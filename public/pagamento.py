from __future__ import annotations

import base64
from datetime import datetime, timezone
import json
import os
import uuid
import urllib.error
import urllib.parse
import urllib.request

from flask import Flask, jsonify, request

try:
    from google.cloud import firestore
    FIRESTORE_IMPORT_ERROR = ""
except Exception as exc:  # pragma: no cover - optional local dependency
    firestore = None
    FIRESTORE_IMPORT_ERROR = str(exc)


app = Flask(__name__)

PAGARME_API_BASE = os.getenv("PAGARME_API_BASE", "https://api.pagar.me/core/v5").rstrip("/")
PAGARME_SECRET_KEY = os.getenv("PAGARME_SECRET_KEY", "").strip()
PAGARME_BASIC_PASSWORD = os.getenv("PAGARME_BASIC_PASSWORD", "x")
LOVE_WRAPPED_PRICE_CENTS = int(os.getenv("LOVE_WRAPPED_PRICE_CENTS", "990"))
LOVE_WRAPPED_ITEM_NAME = os.getenv("LOVE_WRAPPED_ITEM_NAME", "Love Wrapped - Revelacao Final")
LOVE_WRAPPED_ITEM_DESCRIPTION = os.getenv(
    "LOVE_WRAPPED_ITEM_DESCRIPTION",
    "Desbloqueie a experiencia completa do Love Wrapped.",
)
LOVE_WRAPPED_PIX_EXPIRES_SECONDS = int(os.getenv("LOVE_WRAPPED_PIX_EXPIRES_SECONDS", "1800"))
LOVE_WRAPPED_PIX_INFO = os.getenv("LOVE_WRAPPED_PIX_INFO", "Love Wrapped Premium")
FIRESTORE_PROJECT = (
    os.getenv("FIRESTORE_PROJECT")
    or os.getenv("GOOGLE_CLOUD_PROJECT")
    or os.getenv("GCP_PROJECT")
    or ""
).strip()
FIRESTORE_DATABASE = os.getenv("FIRESTORE_DATABASE", "(default)").strip() or "(default)"
PAYMENT_STATUS_COLLECTION = os.getenv("PAYMENT_STATUS_COLLECTION", "payment_statuses").strip() or "payment_statuses"
ENTITLEMENT_COLLECTION = os.getenv("ENTITLEMENT_COLLECTION", "entitlements").strip() or "entitlements"
ACCESS_CODE_COLLECTION = os.getenv("ACCESS_CODE_COLLECTION", "access_codes").strip() or "access_codes"
LOVE_WRAPPED_ACCESS_CODES = os.getenv("LOVE_WRAPPED_ACCESS_CODES", "").strip()

_firestore_client = None


def frontend_base_url() -> str:
    origin = request.headers.get("Origin", "").strip()
    if origin:
        return origin.rstrip("/")
    host = request.host.split(":")[0]
    return f"http://{host}:5500"


def corsify(response):
    response.headers["Access-Control-Allow-Origin"] = request.headers.get("Origin", "*")
    response.headers["Access-Control-Allow-Headers"] = "Content-Type"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS"
    return response


@app.after_request
def add_cors_headers(response):
    return corsify(response)


def pagarme_enabled() -> bool:
    return bool(PAGARME_SECRET_KEY)


def pagarme_auth_header() -> str:
    token = f"{PAGARME_SECRET_KEY}:{PAGARME_BASIC_PASSWORD}".encode("utf-8")
    return f"Basic {base64.b64encode(token).decode('ascii')}"


def pagarme_request(
    method: str,
    path: str,
    payload: dict | list | None = None,
    *,
    base_url: str | None = None,
    query: dict | None = None,
) -> dict | list:
    body = None
    headers = {
        "Authorization": pagarme_auth_header(),
        "Accept": "application/json",
    }

    if payload is not None:
        body = json.dumps(payload).encode("utf-8")
        headers["Content-Type"] = "application/json"

    url = f"{base_url or PAGARME_API_BASE}{path}"
    if query:
        url = f"{url}?{urllib.parse.urlencode(query, doseq=True)}"

    req = urllib.request.Request(
        url,
        data=body,
        headers=headers,
        method=method.upper(),
    )

    try:
        with urllib.request.urlopen(req, timeout=20) as response:
            raw = response.read().decode("utf-8")
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raw = exc.read().decode("utf-8", errors="replace")
        details = raw
        try:
            parsed = json.loads(raw)
            details = parsed.get("message") or parsed.get("errors") or parsed
        except json.JSONDecodeError:
            pass
        raise RuntimeError(f"Pagar.me respondeu {exc.code}: {details}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Nao foi possivel conectar ao Pagar.me: {exc.reason}") from exc


def digits_only(value: str) -> str:
    return "".join(char for char in str(value or "") if char.isdigit())


def normalize_email(value: str) -> str:
    return str(value or "").strip().lower()


def normalize_access_code(value: str) -> str:
    raw = str(value or "").strip().upper()
    return "".join(char for char in raw if char.isalnum() or char in {"-", "_"})


def utcnow_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def firestore_enabled() -> bool:
    return firestore is not None and bool(FIRESTORE_PROJECT)


def get_firestore_client():
    global _firestore_client
    if not firestore_enabled():
        return None
    if _firestore_client is None:
        _firestore_client = firestore.Client(project=FIRESTORE_PROJECT, database=FIRESTORE_DATABASE)
    return _firestore_client


def payment_doc_ids(order_id: str | None = None, reference_code: str | None = None) -> list[str]:
    ids: list[str] = []
    order_id = str(order_id or "").strip()
    reference_code = str(reference_code or "").strip()
    if order_id:
        ids.append(f"order__{order_id}")
    if reference_code and reference_code != order_id:
        ids.append(f"ref__{reference_code}")
    return ids


def identity_doc_ids(document: str | None = None, email: str | None = None) -> list[str]:
    ids: list[str] = []
    document = digits_only(document or "")
    email = normalize_email(email or "")
    if document:
        ids.append(f"document__{document}")
    if email:
        ids.append(f"email__{email}")
    return ids


def build_customer_identity(customer_input: dict | None = None, *, fallback_email: bool = False) -> dict:
    customer_input = customer_input if isinstance(customer_input, dict) else {}

    name = str(customer_input.get("name") or "").strip() or "Cliente Love Wrapped"
    email = normalize_email(customer_input.get("email") or "")
    if fallback_email and "@" not in email:
        email = f"cliente-{uuid.uuid4().hex[:10]}@lovewrapped.local"

    document = digits_only(customer_input.get("document") or "")
    phone = digits_only(customer_input.get("phone") or "")
    if phone.startswith("55") and len(phone) in (12, 13):
        phone = phone[2:]

    return {
        "name": name[:64],
        "email": email[:64],
        "document": document,
        "phone": phone,
    }


def get_access_codes_from_env() -> set[str]:
    return {
        normalize_access_code(code)
        for code in LOVE_WRAPPED_ACCESS_CODES.split(",")
        if normalize_access_code(code)
    }


def load_saved_payment_state(order_code: str) -> dict | None:
    client = get_firestore_client()
    if not client:
        return None

    token = str(order_code or "").strip()
    if not token:
        return None

    lookup_ids = [f"order__{token}", f"ref__{token}"] if token.startswith("or_") else [f"ref__{token}", f"order__{token}"]
    collection = client.collection(PAYMENT_STATUS_COLLECTION)
    for doc_id in lookup_ids:
        snapshot = collection.document(doc_id).get()
        if snapshot.exists:
            return snapshot.to_dict() or {}

    query_fields = ["order_id", "reference_code"] if token.startswith("or_") else ["reference_code", "order_id"]
    for field_name in query_fields:
        matches = collection.where(field_name, "==", token).limit(1).stream()
        for snapshot in matches:
            if snapshot.exists:
                return snapshot.to_dict() or {}
    return None


def load_entitlement(*, document: str | None = None, email: str | None = None) -> dict | None:
    client = get_firestore_client()
    if not client:
        return None

    collection = client.collection(ENTITLEMENT_COLLECTION)
    for doc_id in identity_doc_ids(document, email):
        snapshot = collection.document(doc_id).get()
        if snapshot.exists:
            return snapshot.to_dict() or {}

    query_values = [("customer_document", digits_only(document or "")), ("customer_email", normalize_email(email or ""))]
    for field_name, value in query_values:
        if not value:
            continue
        matches = collection.where(field_name, "==", value).limit(1).stream()
        for snapshot in matches:
            if snapshot.exists:
                return snapshot.to_dict() or {}

    return None


def find_approved_payment_by_identity(*, document: str | None = None, email: str | None = None) -> dict | None:
    client = get_firestore_client()
    if not client:
        return None

    collection = client.collection(PAYMENT_STATUS_COLLECTION)
    query_values = [("customer_document", digits_only(document or "")), ("customer_email", normalize_email(email or ""))]
    for field_name, value in query_values:
        if not value:
            continue
        matches = collection.where(field_name, "==", value).limit(10).stream()
        for snapshot in matches:
            if not snapshot.exists:
                continue
            data = snapshot.to_dict() or {}
            if data.get("approved") or str(data.get("status") or "").lower() == "paid":
                return data

    return None


def persist_payment_state(
    *,
    order_id: str | None = None,
    reference_code: str | None = None,
    approved: bool,
    status: str,
    source: str,
    event_name: str | None = None,
    amount: int | None = None,
    metadata_source: str | None = None,
    metadata_flow: str | None = None,
    customer_name: str | None = None,
    customer_email: str | None = None,
    customer_document: str | None = None,
) -> None:
    client = get_firestore_client()
    if not client:
        return

    doc_ids = payment_doc_ids(order_id, reference_code)
    if not doc_ids:
        return

    payload = {
        "order_id": str(order_id or "").strip(),
        "reference_code": str(reference_code or "").strip(),
        "approved": bool(approved),
        "status": str(status or "unknown").lower(),
        "source": str(source or "unknown"),
        "event_name": str(event_name or "").lower(),
        "amount": int(amount or 0),
        "metadata_source": str(metadata_source or "").strip(),
        "metadata_flow": str(metadata_flow or "").strip(),
        "customer_name": str(customer_name or "").strip(),
        "customer_email": normalize_email(customer_email or ""),
        "customer_document": digits_only(customer_document or ""),
        "updated_at": utcnow_iso(),
    }

    batch = client.batch()
    collection = client.collection(PAYMENT_STATUS_COLLECTION)
    for doc_id in doc_ids:
        batch.set(collection.document(doc_id), payload, merge=True)
    batch.commit()


def grant_entitlement(
    customer_input: dict | None = None,
    *,
    source: str,
    order_id: str | None = None,
    reference_code: str | None = None,
    access_code: str | None = None,
    note: str | None = None,
) -> bool:
    customer = build_customer_identity(customer_input)
    doc_ids = identity_doc_ids(customer.get("document"), customer.get("email"))
    client = get_firestore_client()
    if not client or not doc_ids:
        return False

    now = utcnow_iso()
    payload = {
        "active": True,
        "source": str(source or "manual").strip(),
        "customer_name": customer.get("name", ""),
        "customer_email": customer.get("email", ""),
        "customer_document": customer.get("document", ""),
        "order_id": str(order_id or "").strip(),
        "reference_code": str(reference_code or "").strip(),
        "access_code": normalize_access_code(access_code or ""),
        "note": str(note or "").strip(),
        "updated_at": now,
        "granted_at": now,
    }

    batch = client.batch()
    collection = client.collection(ENTITLEMENT_COLLECTION)
    for doc_id in doc_ids:
        batch.set(collection.document(doc_id), payload, merge=True)
    batch.commit()
    return True


def load_access_code(access_code: str) -> dict | None:
    normalized = normalize_access_code(access_code)
    if not normalized:
        return None

    if normalized in get_access_codes_from_env():
        return {
            "code": normalized,
            "doc_id": f"env__{normalized}",
            "active": True,
            "source": "env",
            "label": "Access code",
            "reusable": True,
            "remaining_uses": None,
        }

    client = get_firestore_client()
    if not client:
        return None

    snapshot = client.collection(ACCESS_CODE_COLLECTION).document(f"code__{normalized}").get()
    if snapshot.exists:
        data = snapshot.to_dict() or {}
        data["code"] = normalized
        data["doc_id"] = snapshot.id
        data["source"] = "firestore"
        return data

    matches = client.collection(ACCESS_CODE_COLLECTION).where("code", "==", normalized).limit(1).stream()
    for snapshot in matches:
        if snapshot.exists:
            data = snapshot.to_dict() or {}
            data["code"] = normalized
            data["doc_id"] = snapshot.id
            data["source"] = "firestore"
            return data

    return None


def redeem_access_code(access_code: str, customer_input: dict | None = None) -> dict:
    normalized = normalize_access_code(access_code)
    record = load_access_code(normalized)
    if not record:
        return {"approved": False, "reason": "invalid_access_code"}

    if record.get("active") is False:
        return {"approved": False, "reason": "inactive_access_code"}

    customer = build_customer_identity(customer_input)

    if record.get("source") == "env":
        return {
            "approved": True,
            "source": "access_code",
            "label": str(record.get("label") or normalized),
            "access_code": normalized,
            "remembered": bool(identity_doc_ids(customer.get("document"), customer.get("email"))),
        }

    client = get_firestore_client()
    if not client:
        return {"approved": False, "reason": "storage_unavailable"}

    doc_id = str(record.get("doc_id") or f"code__{normalized}").strip()
    doc_ref = client.collection(ACCESS_CODE_COLLECTION).document(doc_id)
    snapshot = doc_ref.get()
    if not snapshot.exists:
        return {"approved": False, "reason": "invalid_access_code"}

    data = snapshot.to_dict() or {}
    if data.get("active") is False:
        return {"approved": False, "reason": "inactive_access_code"}

    remaining_uses = data.get("remaining_uses")
    next_remaining = remaining_uses
    if remaining_uses is not None:
        try:
            remaining_uses = int(remaining_uses)
        except (TypeError, ValueError):
            remaining_uses = 0
        if remaining_uses <= 0:
            return {"approved": False, "reason": "access_code_exhausted"}
        next_remaining = remaining_uses - 1

    updates = {
        "last_redeemed_at": utcnow_iso(),
        "last_redeemed_by_name": customer.get("name", ""),
        "last_redeemed_by_email": customer.get("email", ""),
        "last_redeemed_by_document": customer.get("document", ""),
        "redemption_count": int(data.get("redemption_count") or 0) + 1,
        "code": normalized,
    }

    if next_remaining is not None:
        updates["remaining_uses"] = max(0, int(next_remaining))
        if int(next_remaining) <= 0 and not bool(data.get("reusable")):
            updates["active"] = False

    doc_ref.set(updates, merge=True)

    return {
        "approved": True,
        "source": "access_code",
        "label": str(data.get("label") or normalized),
        "access_code": normalized,
        "remembered": bool(identity_doc_ids(customer.get("document"), customer.get("email"))),
    }


def find_first_dict(payload, keys: set[str] | tuple[str, ...] | list[str]) -> dict | None:
    wanted = {str(key).lower() for key in keys}

    def walk(value):
        if isinstance(value, dict):
            for key, nested in value.items():
                if str(key).lower() in wanted and isinstance(nested, dict):
                    return nested
            for nested in value.values():
                found = walk(nested)
                if isinstance(found, dict):
                    return found
        elif isinstance(value, list):
            for nested in value:
                found = walk(nested)
                if isinstance(found, dict):
                    return found
        return None

    return walk(payload)


def extract_customer_summary(payload: dict | None = None) -> dict:
    if isinstance(payload, dict):
        customer = payload.get("customer")
        if isinstance(customer, dict):
            return build_customer_identity(customer)

    customer = find_first_dict(payload or {}, ("customer",)) or {}
    return build_customer_identity(customer)


def build_pix_customer(customer_input: dict | None = None) -> dict:
    profile = build_customer_identity(customer_input, fallback_email=True)

    customer = {
        "name": profile["name"],
        "email": profile["email"],
    }

    document = profile["document"]
    if len(document) == 11:
        customer["document"] = document
        customer["document_type"] = "cpf"
        customer["type"] = "individual"
    elif len(document) == 14:
        customer["document"] = document
        customer["document_type"] = "cnpj"
        customer["type"] = "company"
    else:
        raise RuntimeError("Para gerar o Pix, informe um CPF valido com 11 numeros.")

    phone = profile["phone"]
    if len(phone) in (10, 11):
        customer["phones"] = {
            "mobile_phone": {
                "country_code": "55",
                "area_code": phone[:2],
                "number": phone[2:],
            }
        }

    return customer


def build_pix_order_payload(reference_code: str, customer_input: dict | None = None) -> dict:
    item_amount = max(100, LOVE_WRAPPED_PRICE_CENTS)
    expires_in = max(900, min(LOVE_WRAPPED_PIX_EXPIRES_SECONDS, 3600))

    return {
        "code": reference_code,
        "closed": True,
        "customer": build_pix_customer(customer_input),
        "items": [
            {
                "amount": item_amount,
                "description": LOVE_WRAPPED_ITEM_DESCRIPTION,
                "quantity": 1,
                "code": reference_code,
            }
        ],
        "payments": [
            {
                "payment_method": "pix",
                "amount": item_amount,
                "pix": {
                    "expires_in": expires_in,
                    "additional_information": [
                        {
                            "name": "Produto",
                            "value": LOVE_WRAPPED_PIX_INFO[:140],
                        }
                    ],
                },
            }
        ],
        "metadata": {
            "source": "love_wrapped",
            "payment_flow": "pix_in_app",
        },
    }


def find_first_value(payload, keys: set[str] | tuple[str, ...] | list[str]):
    wanted = {str(key).lower() for key in keys}

    def walk(value):
        if isinstance(value, dict):
            for key, nested in value.items():
                if str(key).lower() in wanted and nested not in (None, "", [], {}):
                    return nested
            for nested in value.values():
                found = walk(nested)
                if found not in (None, "", [], {}):
                    return found
        elif isinstance(value, list):
            for nested in value:
                found = walk(nested)
                if found not in (None, "", [], {}):
                    return found
        return None

    return walk(payload)


def extract_pix_response(order: dict, fallback_code: str) -> dict:
    qr_code_url = find_first_value(order, ("qr_code_url", "qrcode_url"))
    qr_code_text = find_first_value(order, ("copy_and_paste", "copy_paste", "pix_code", "qr_code"))
    qr_code_base64 = find_first_value(order, ("qr_code_base64", "qrcode_base64"))
    expires_at = find_first_value(order, ("expires_at", "expiration_date"))
    status = str(order.get("status") or find_first_value(order, ("status",)) or "pending").lower()
    amount = order.get("amount") or find_first_value(order, ("amount",)) or max(100, LOVE_WRAPPED_PRICE_CENTS)
    order_id = str(order.get("id") or "").strip()
    reference_code = str(order.get("code") or fallback_code)
    polling_token = order_id or reference_code

    if isinstance(qr_code_text, str) and qr_code_text.startswith("http"):
        qr_code_url = qr_code_text
        qr_code_text = ""

    gateway_errors = find_first_value(order, ("errors",))
    if status == "failed" and gateway_errors:
        if isinstance(gateway_errors, list) and gateway_errors:
            first_error = gateway_errors[0]
            if isinstance(first_error, dict) and first_error.get("message"):
                raise RuntimeError(str(first_error["message"]))
            if isinstance(first_error, str):
                raise RuntimeError(first_error)
        raise RuntimeError(str(gateway_errors))

    if not any([qr_code_url, qr_code_text, qr_code_base64]):
        print("[PAGAR.ME] resposta do pedido Pix sem QR identificavel:")
        print(json.dumps(order, ensure_ascii=True, indent=2))
        raise RuntimeError("O Pagar.me criou o pedido, mas nao retornou o QR Code do Pix.")

    return {
        "provider": "pagarme",
        "payment_method": "pix",
        "order_id": order_id,
        "order_code": polling_token,
        "reference_code": reference_code,
        "status": status,
        "amount": amount,
        "expires_at": expires_at,
        "qr_code_url": qr_code_url,
        "qr_code_text": qr_code_text,
        "qr_code_base64": qr_code_base64,
        "raw": order,
    }


def create_pix_payment(customer_input: dict | None = None) -> dict:
    customer = build_customer_identity(customer_input)
    reference_code = f"lw_pix_{uuid.uuid4().hex[:18]}"
    payload = build_pix_order_payload(reference_code, customer_input)
    print(
        "[PAGAR.ME] criando pedido Pix com "
        f"amount={payload['payments'][0]['amount']} "
        f"expires_in={payload['payments'][0]['pix']['expires_in']}"
    )
    order = pagarme_request("POST", "/orders", payload)
    payment = extract_pix_response(order, reference_code)
    persist_payment_state(
        order_id=payment["order_id"],
        reference_code=payment["reference_code"],
        approved=payment["status"] == "paid",
        status=payment["status"],
        source="create_payment",
        amount=payment["amount"],
        metadata_source="love_wrapped",
        metadata_flow="pix_in_app",
        customer_name=customer.get("name"),
        customer_email=customer.get("email"),
        customer_document=customer.get("document"),
    )
    if payment["status"] == "paid":
        grant_entitlement(
            customer,
            source="payment",
            order_id=payment["order_id"],
            reference_code=payment["reference_code"],
        )
    return payment


def find_order_by_reference_code(reference_code: str) -> dict | None:
    orders_response = pagarme_request(
        "GET",
        "/orders",
        query={
            "code": reference_code,
            "size": 1,
        },
    )

    if isinstance(orders_response, dict):
        orders = orders_response.get("data") or []
        if isinstance(orders, list) and orders:
            return orders[0]

    return None


def get_order_status(order_code: str) -> dict:
    try:
        if str(order_code).startswith("or_"):
            order = pagarme_request("GET", f"/orders/{order_code}")
        else:
            order = find_order_by_reference_code(order_code)
            if not order:
                return {
                    "found": False,
                    "approved": False,
                    "status": "unknown",
                    "order": None,
                }
    except RuntimeError as exc:
        if "respondeu 404" in str(exc):
            return {
                "found": False,
                "approved": False,
                "status": "unknown",
                "order": None,
            }
        else:
            raise

    if not order:
        return {
            "found": False,
            "approved": False,
            "status": "unknown",
            "order": None,
        }

    order_status = str(order.get("status") or "").lower()
    charges = order.get("charges") if isinstance(order.get("charges"), list) else []
    charge_statuses = [str(charge.get("status") or "").lower() for charge in charges]
    transaction_statuses = [
        str((charge.get("last_transaction") or {}).get("status") or "").lower()
        for charge in charges
        if isinstance(charge, dict)
    ]

    statuses = [status for status in [order_status, *charge_statuses, *transaction_statuses] if status]
    approved = any(status in {"paid", "succeeded", "captured"} for status in statuses)

    if approved:
        resolved_status = "paid"
    elif any(status in {"pending", "processing", "waiting_payment"} for status in statuses):
        resolved_status = "pending"
    elif statuses:
        resolved_status = statuses[0]
    else:
        resolved_status = "unknown"

    print(
        "[PAGAR.ME] status consultado "
        f"order={order_code} order_status={order_status or 'none'} "
        f"charge_statuses={charge_statuses} tx_statuses={transaction_statuses}"
    )

    return {
        "found": True,
        "approved": approved,
        "status": resolved_status,
        "order": order,
    }


def extract_webhook_context(payload: dict) -> dict:
    event_name = str(
        payload.get("type")
        or payload.get("event")
        or payload.get("webhook_event")
        or find_first_value(payload, ("type", "event", "webhook_event"))
        or ""
    ).strip().lower()

    order_id = str(find_first_value(payload, ("order_id",)) or "").strip()
    if not order_id:
        maybe_id = str(find_first_value(payload, ("id",)) or "").strip()
        if maybe_id.startswith("or_"):
            order_id = maybe_id

    reference_code = str(find_first_value(payload, ("order_code",)) or "").strip()
    if not reference_code:
        reference_code = str(find_first_value(payload, ("code",)) or "").strip()

    metadata = find_first_dict(payload, ("metadata",)) or {}
    status = str(find_first_value(payload, ("status",)) or "").strip().lower()
    amount = find_first_value(payload, ("amount",))

    return {
        "event_name": event_name,
        "order_id": order_id,
        "reference_code": reference_code,
        "status": status,
        "metadata_source": str(metadata.get("source") or "").strip(),
        "metadata_flow": str(metadata.get("payment_flow") or "").strip(),
        "amount": int(amount or 0),
        "customer": extract_customer_summary(payload),
    }


def classify_webhook_status(event_name: str, status: str) -> tuple[bool, str]:
    event_name = str(event_name or "").lower()
    status = str(status or "").lower()

    if event_name in {"order.paid", "charge.paid"} or status in {"paid", "succeeded", "captured"}:
        return True, "paid"
    if event_name in {"order.payment_failed", "charge.payment_failed"} or status in {
        "failed",
        "chargedback",
        "canceled",
        "cancelled",
    }:
        return False, status or "failed"
    if status in {"pending", "processing", "waiting_payment"}:
        return False, "pending"
    return False, status or "unknown"


def resolve_premium_access(customer_input: dict | None = None, access_code: str | None = None) -> dict:
    customer = build_customer_identity(customer_input)
    document = customer.get("document", "")
    email = customer.get("email", "")
    normalized_code = normalize_access_code(access_code or "")

    entitlement = load_entitlement(document=document, email=email)
    if entitlement and entitlement.get("active", True):
        return {
            "approved": True,
            "source": "entitlement",
            "remembered": True,
            "label": str(entitlement.get("note") or "Acesso liberado"),
        }

    approved_payment = find_approved_payment_by_identity(document=document, email=email)
    if approved_payment:
        grant_entitlement(
            {
                "name": customer.get("name") or approved_payment.get("customer_name") or "",
                "email": email or approved_payment.get("customer_email") or "",
                "document": document or approved_payment.get("customer_document") or "",
            },
            source="previous_payment",
            order_id=approved_payment.get("order_id"),
            reference_code=approved_payment.get("reference_code"),
            note="Liberado por pagamento anterior",
        )
        return {
            "approved": True,
            "source": "previous_payment",
            "remembered": True,
            "label": "Pagamento anterior encontrado",
        }

    if normalized_code:
        redeemed = redeem_access_code(normalized_code, customer)
        if redeemed.get("approved"):
            remembered = False
            if document or email:
                remembered = grant_entitlement(
                    customer,
                    source="access_code",
                    access_code=normalized_code,
                    note=str(redeemed.get("label") or ""),
                )
            return {
                "approved": True,
                "source": "access_code",
                "remembered": remembered,
                "label": str(redeemed.get("label") or normalized_code),
            }

    return {
        "approved": False,
        "source": "payment_required",
        "remembered": False,
    }


@app.route("/health", methods=["GET"])
def health():
    return jsonify(
        {
            "ok": True,
            "provider": "pagarme",
            "pagarme_enabled": pagarme_enabled(),
            "firestore_enabled": firestore_enabled(),
            "privacy": "O arquivo do WhatsApp continua sendo processado localmente no frontend.",
        }
    )


@app.route("/resolver-acesso", methods=["POST", "OPTIONS"])
def resolver_acesso():
    if request.method == "OPTIONS":
        return corsify(app.make_default_options_response())

    try:
        payload = request.get_json(silent=True) or {}
        customer = payload.get("customer") if isinstance(payload, dict) else {}
        access_code = payload.get("access_code") if isinstance(payload, dict) else ""
        result = resolve_premium_access(customer if isinstance(customer, dict) else {}, access_code)
        return jsonify(result)
    except Exception as exc:
        print(f"\n[LOVE WRAPPED] erro ao resolver acesso: {exc}\n")
        return jsonify(error=str(exc)), 400


@app.route("/criar-pagamento", methods=["POST", "OPTIONS"])
def criar_pagamento():
    if request.method == "OPTIONS":
        return corsify(app.make_default_options_response())

    if not pagarme_enabled():
        return jsonify(error="Configure PAGARME_SECRET_KEY antes de usar o pagamento."), 503

    try:
        payload = request.get_json(silent=True) or {}
        customer = payload.get("customer") if isinstance(payload, dict) else {}
        payment = create_pix_payment(customer if isinstance(customer, dict) else {})
        return jsonify(
            {
                "provider": payment["provider"],
                "payment_method": payment["payment_method"],
                "order_id": payment["order_id"],
                "order_code": payment["order_code"],
                "reference_code": payment["reference_code"],
                "status": payment["status"],
                "amount": payment["amount"],
                "expires_at": payment["expires_at"],
                "qr_code_url": payment["qr_code_url"],
                "qr_code_text": payment["qr_code_text"],
                "qr_code_base64": payment["qr_code_base64"],
            }
        )
    except Exception as exc:  # pragma: no cover - external API call
        print(f"\n[PAGAR.ME] erro ao criar Pix: {exc}\n")
        return jsonify(error=str(exc)), 403


@app.route("/status-pagamento", methods=["GET", "OPTIONS"])
def status_pagamento():
    if request.method == "OPTIONS":
        return corsify(app.make_default_options_response())

    if not pagarme_enabled():
        return jsonify(error="Configure PAGARME_SECRET_KEY antes de consultar pagamentos."), 503

    order_code = (request.args.get("order_code") or "").strip()
    if not order_code:
        return jsonify(error="Informe order_code para consultar o pagamento."), 400

    try:
        saved_status = load_saved_payment_state(order_code)
        if saved_status and (saved_status.get("approved") or saved_status.get("status") in {"paid", "failed", "chargedback", "canceled"}):
            if bool(saved_status.get("approved")) or str(saved_status.get("status") or "").lower() == "paid":
                grant_entitlement(
                    {
                        "name": saved_status.get("customer_name") or "",
                        "email": saved_status.get("customer_email") or "",
                        "document": saved_status.get("customer_document") or "",
                    },
                    source="saved_payment",
                    order_id=saved_status.get("order_id"),
                    reference_code=saved_status.get("reference_code"),
                )
            return jsonify(
                {
                    "provider": "pagarme",
                    "order_code": order_code,
                    "approved": bool(saved_status.get("approved")),
                    "found": True,
                    "status": str(saved_status.get("status") or "unknown"),
                }
            )

        status = get_order_status(order_code)
        order = status.get("order") if isinstance(status.get("order"), dict) else {}
        customer = extract_customer_summary(order)
        persist_payment_state(
            order_id=str(order.get("id") or order_code if order_code.startswith("or_") else "").strip(),
            reference_code=str(order.get("code") or order_code).strip(),
            approved=status["approved"],
            status=status["status"],
            source="status_poll",
            amount=int(order.get("amount") or 0),
            metadata_source=str((order.get("metadata") or {}).get("source") or ""),
            metadata_flow=str((order.get("metadata") or {}).get("payment_flow") or ""),
            customer_name=customer.get("name"),
            customer_email=customer.get("email"),
            customer_document=customer.get("document"),
        )
        if status["approved"]:
            grant_entitlement(
                customer,
                source="payment",
                order_id=str(order.get("id") or "").strip(),
                reference_code=str(order.get("code") or "").strip(),
            )
        return jsonify(
            {
                "provider": "pagarme",
                "order_code": order_code,
                "approved": status["approved"],
                "found": status["found"],
                "status": status["status"],
            }
        )
    except Exception as exc:  # pragma: no cover - external API call
        print(f"\n[PAGAR.ME] erro ao consultar pedido {order_code}: {exc}\n")
        return jsonify(error=str(exc)), 403


@app.route("/webhooks/pagarme", methods=["GET", "POST", "OPTIONS"])
def webhook_pagarme():
    if request.method == "OPTIONS":
        return corsify(app.make_default_options_response())

    if request.method == "GET":
        return jsonify(
            {
                "ok": True,
                "provider": "pagarme",
                "webhook": "ready",
                "expected_method": "POST",
            }
        )

    payload = request.get_json(silent=True) or {}
    if not isinstance(payload, dict):
        return jsonify(ok=True, ignored=True, reason="invalid_payload"), 200

    context = extract_webhook_context(payload)
    event_name = context["event_name"]
    approved, resolved_status = classify_webhook_status(event_name, context["status"])

    if context["metadata_source"] not in {"", "love_wrapped"}:
        return jsonify(ok=True, ignored=True, reason="foreign_source"), 200

    if not (context["order_id"] or context["reference_code"]):
        return jsonify(ok=True, ignored=True, reason="missing_order_reference"), 200

    persist_payment_state(
        order_id=context["order_id"],
        reference_code=context["reference_code"],
        approved=approved,
        status=resolved_status,
        source="webhook",
        event_name=event_name,
        amount=context["amount"],
        metadata_source=context["metadata_source"] or "love_wrapped",
        metadata_flow=context["metadata_flow"] or "pix_in_app",
        customer_name=context["customer"].get("name"),
        customer_email=context["customer"].get("email"),
        customer_document=context["customer"].get("document"),
    )

    if approved:
        grant_entitlement(
            context["customer"],
            source="webhook",
            order_id=context["order_id"],
            reference_code=context["reference_code"],
        )

    print(
        "[PAGAR.ME] webhook recebido "
        f"event={event_name or 'unknown'} "
        f"order_id={context['order_id'] or 'none'} "
        f"reference_code={context['reference_code'] or 'none'} "
        f"status={resolved_status}"
    )

    return jsonify(
        {
            "ok": True,
            "stored": True,
            "event": event_name,
            "order_id": context["order_id"],
            "reference_code": context["reference_code"],
            "status": resolved_status,
            "approved": approved,
        }
    )


if __name__ == "__main__":
    print("Servidor Love Wrapped rodando na porta 4242 com Pagar.me...")
    app.run(host="0.0.0.0", port=4242)
