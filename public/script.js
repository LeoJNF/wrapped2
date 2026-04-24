let currentSlide = 1;
let statsData = null;
const totalSlides = 12;
let slideInterval;
let imageUrls = [];
let isPaused = false;
let startTime;
let remainingTime = 5000;
let currentLang = 'pt';
let isPremium = false;
let isTransitioning = false;
let iphoneTutorialIndex = 0;
let paymentStatusPoll = null;
const FORCE_DEV_MODE = false;
let isTestMode = FORCE_DEV_MODE;
const PAYMENT_ORDER_STORAGE_KEY = 'loveWrappedPendingOrderCode';
const PAYMENT_PIX_STORAGE_KEY = 'loveWrappedPendingPixData';
const PAYMENT_PIX_CUSTOMER_STORAGE_KEY = 'loveWrappedPixCustomer';
let latestPixPayment = null;

const slideDurations = {
    1: 4400,
    2: 4800,
    3: 4300,
    4: 4300,
    5: 4200,
    6: 4500,
    7: 4400,
    8: 4300,
    9: 4200,
    10: 4600,
    11: 4300,
    12: 4500,
};

const i18n = {
    pt: {
        subtitle: "Uma jornada digital pelo nosso amor", 
        btnProcess: "✨ Revelar Nossa História", 
        label1: "Arquivo do WhatsApp (.txt)", 
        label2: "Fotos do Casal (Opcional - Até 10)", 
        click1: "Clique para selecionar o arquivo", 
        click2: "Clique para adicionar as fotos",
        trustTitle: "Arquivo 100% local no navegador", 
        trustDesc: "Seu .txt do WhatsApp não é enviado para servidor. O pagamento premium é online via Pagar.me.",
        tutAndroidTitle: "Android: como exportar o chat",
        tutAndroidDesc: "1. Abra a conversa no WhatsApp.<br>2. Toque nos três pontos no topo.<br>3. Entre em <b>Mais</b> e depois em <b>Exportar conversa</b>.<br>4. Escolha <b>Sem mídia</b>.<br>5. Salve o arquivo .txt. Se vier em .zip, extraia antes de enviar.",
        tutIosTitle: "iPhone: tutorial completo para exportar o chat",
        tutIosDesc: "Use os botoes abaixo para ir passando o tutorial no seu ritmo.",
        tutIosStoryLabel: "Tutorial iPhone",
        tutIosPrev: "Voltar",
        tutIosNext: "Avancar",
        tutIosStepLabel: "Passo",
        tutIosSteps: [
            "Abra a conversa no WPP e toque no nome da pessoa no topo da tela.",
            "Role para baixo e toque em Exportar conversa.",
            "Escolha Sem midia.",
            "Toque em Salvar em Arquivos.",
            "Salve.",
            "Agora va para o app Arquivos.",
            "Entre em Mais Recentes e toque no arquivo ZIP baixado.",
            "A conversa vai aparecer como um arquivo TXT.",
            "Volte para o Love Wrapped e clique para adicionar arquivo.",
            "Selecione a sua conversa exportada.",
            "Clique para gerar o seu Love Wrapped."
        ],
        termsLink: "Termos de Uso", privacyLink: "Política de Privacidade",
        termsTitle: "Termos de Uso", termsContent: "<p>O Love Wrapped é um serviço de entretenimento interativo. As métricas geradas são baseadas em padrões de texto e não garantimos exatidão científica absoluta.</p><p>Ao realizar o pagamento do serviço Premium, você concorda com o processamento seguro realizado via Pagar.me. Por se tratar de um produto digital entregue instantaneamente na tela, não oferecemos reembolsos após a geração das imagens premium com fotos.</p>",
        privacyTitle: "Política de Privacidade", privacyContent: "<p>A sua privacidade é nossa maior prioridade.</p><p><b>Arquivo do WhatsApp:</b> todo o processamento do .txt acontece no navegador do seu dispositivo. O conteúdo da conversa não é enviado, armazenado ou lido pelos nossos servidores.</p><p><b>Pagamentos Premium:</b> quando você decide desbloquear a versão premium, o checkout é processado online com criptografia via Pagar.me. Nós não temos acesso aos dados completos do seu cartão.</p>",
        btnDownload: "📸 Baixar", btnExit: "✖️ Sair", btnPaywall: "🔓 Desbloquear Tudo (R$ 9,90)",
        introText: "Esse é o resumo do nosso amor...",
        s1_t1: "A Nossa História", s1_sub: "Capítulo 1", s1_copy: "Entre mensagens comuns e momentos especiais, essa foi a forma que o amor de vocês ocupou a tela.",
        s2_t1: "O Começo", s2_content: (date, author) => `Em <span class="highlight">${date}</span>,<br><span class="highlight">${author}</span> mandou a mensagem que abriu tudo isso:`, s2_followup: "E dali em diante a conversa nunca mais voltou a ser só conversa.",
        s3_t1: "O Crescimento", s3_content: "De uma primeira mensagem para uma história inteira. Até agora, vocês trocaram", s3_sub: "mensagens entre rotina, carinho, piada interna e saudade.",
        s4_t1: "A Emoção", s4_title: "A distância também falou.", s4_content: "Mesmo quando o dia apertou, a palavra 'saudade' sempre encontrava um jeito de aparecer.", s4_sub: "Foi o amor lembrando que, mesmo longe, a conversa continuava puxando um pelo outro.", s4_caption: "vezes em que a falta virou mensagem.",
        s5_t1: "A Alegria", s5_content: "Mas nem tudo foi saudade. No meio da correria, vocês também fizeram o chat respirar leve de novo.", s5_sub: "risadas espalhadas ao longo da história.",
        s6_t1: "O Pico", s6_content: "Entre tantos dias, teve um em que parecia impossível parar de conversar.", s6_sub: "O chat ganhou ritmo de maratona e virou memória instantânea.", s6_label: "dia mais intenso", s6_msgs_sub: "mensagens em apenas 24 horas.",
        s7_t1: "A Sintonia", s7_content: "Toda relação tem um ritmo. E aqui dá para ver quem mais segurou o teclado na maior parte do tempo.", s7_sub: "Quem mais puxou a conversa foi:",
        s8_t1: "Marcas do Chat", s8_content: "Algumas palavras apareceram tanto que viraram assinatura do relacionamento.", s8_sub: "As palavras que mais acompanham o jeito de vocês se encontrarem no chat.",
        s9_t1: "O Símbolo", s9_content: "Se tudo isso precisasse caber em um só símbolo, provavelmente seria este.", s9_sub: "O emoji que mais acompanhou as conversas e os sentimentos.",
        s10_t1: "O Sentimento", s10_content: "No fim, sobrou uma certeza que foi ficando mais forte a cada mensagem.", s10_sub: "E ela aparece inteira no último slide.",
        s11_t1: "A Jornada", s11_title: "Essa história atravessou tempo de verdade.", s11_content: "Entre a primeira e a última mensagem, o amor de vocês foi criando presença, rotina e memória.",
        s11_active_label: "dias diferentes conversando", s11_span_label: "tempo de história", s11_range: "do primeiro ao último capítulo do chat.",
        s12_t1: "O Infinito", s12_content: "A maior certeza que construímos...", s12_sub: "Total de vezes que dissemos 'Te amo':",
        te_amo_text: "disse 'Te amo'", vezes: "vezes"
    },
    en: {
        subtitle: "A digital journey of our love", 
        btnProcess: "✨ Reveal Our Story", 
        label1: "WhatsApp Chat (.txt)", 
        label2: "Couple Photos (Optional - Max 10)", 
        click1: "Click to select file", 
        click2: "Click to add photos",
        trustTitle: "100% Offline & Secure", 
        trustDesc: "Your WhatsApp .txt is processed locally on your device browser. Premium checkout is online via Pagar.me.",
        tutAndroidTitle: "Android: how to export the chat",
        tutAndroidDesc: "1. Open the WhatsApp chat.<br>2. Tap the three dots at the top.<br>3. Go to <b>More</b> and then <b>Export chat</b>.<br>4. Choose <b>Without media</b>.<br>5. Save the .txt file. If it comes as .zip, extract it before uploading.",
        tutIosTitle: "iPhone: full tutorial to export the chat",
        tutIosDesc: "Use the buttons below to go through the tutorial at your own pace.",
        tutIosStoryLabel: "iPhone tutorial",
        tutIosPrev: "Back",
        tutIosNext: "Next",
        tutIosStepLabel: "Step",
        tutIosSteps: [
            "Open the WhatsApp chat and tap the person's name at the top of the screen.",
            "Scroll down and tap Export Chat.",
            "Choose Without Media.",
            "Tap Save to Files.",
            "Save it.",
            "Now open the Files app.",
            "Go to Recents and tap the downloaded ZIP file.",
            "Your conversation will be exported as a TXT file.",
            "Go back to Love Wrapped and click to add the file.",
            "Select your exported conversation.",
            "Click to generate your Love Wrapped."
        ],
        termsLink: "Terms of Use", privacyLink: "Privacy Policy",
        termsTitle: "Terms of Use", termsContent: "<p>Love Wrapped is an interactive entertainment service. Metrics are based on text patterns and we don't guarantee absolute scientific accuracy.</p><p>By purchasing the Premium service, you agree to secure processing via Pagar.me. Since this is a digital product delivered instantly, we do not offer refunds after premium images are generated.</p>",
        privacyTitle: "Privacy Policy", privacyContent: "<p>Your privacy is our top priority.</p><p><b>WhatsApp file:</b> your .txt is processed directly in your browser. Chat content is never sent to, stored, or read by our servers.</p><p><b>Premium payments:</b> if you unlock premium, checkout is processed online with encryption via Pagar.me. We do not have access to your full credit card data.</p>",
        btnDownload: "📸 Download", btnExit: "✖️ Exit", btnPaywall: "🔓 Unlock Everything ($1.99)",
        introText: "This is the summary of our love...",
        s1_t1: "Our Story", s1_sub: "Chapter 1", s1_copy: "Between ordinary messages and unforgettable moments, this is how your love filled the screen.",
        s2_t1: "The Beginning", s2_content: (date, author) => `On <span class="highlight">${date}</span>,<br><span class="highlight">${author}</span> sent the message that opened everything:`, s2_followup: "And from that point on, the chat was never just a chat again.",
        s3_t1: "The Growth", s3_content: "From one message to a whole story. So far, you've exchanged", s3_sub: "messages of routine, affection, inside jokes, and missing each other.",
        s4_t1: "The Emotion", s4_title: "Distance had a voice too.", s4_content: "Even when life got busy, the feeling of missing each other kept finding its way back.", s4_sub: "Love kept showing up in the middle of the conversation.", s4_caption: "times that longing became a message.",
        s5_t1: "The Joy", s5_content: "But it was not only longing. In the middle of everything, you still found reasons to laugh together.", s5_sub: "laughs spread across the chat.",
        s6_t1: "The Peak", s6_content: "Among so many days, one of them felt impossible to stop.", s6_sub: "The chat turned into a full marathon.", s6_label: "most intense day", s6_msgs_sub: "messages in just 24 hours.",
        s7_t1: "The Rhythm", s7_content: "Every relationship has a rhythm. Here, you can see who carried the keyboard most of the time.", s7_sub: "The one who led the conversation most was:",
        s8_t1: "Chat Signatures", s8_content: "Some words appeared so often that they became part of your identity as a couple.", s8_sub: "The words that best mark the way you meet in the chat.",
        s9_t1: "The Symbol", s9_content: "If all of this had to fit into one symbol, it would probably be this one.", s9_sub: "The emoji that followed your feelings the most.",
        s10_t1: "The Feeling", s10_content: "In the end, one certainty kept growing stronger with every message.", s10_sub: "And it appears fully on the last slide.",
        s11_t1: "The Journey", s11_title: "This story has already crossed real time.", s11_content: "Between the first and the last message, your love kept turning presence into routine and memory.",
        s11_active_label: "different days talking", s11_span_label: "time together in chat", s11_range: "from the first to the last chapter of your chat.",
        s12_t1: "The Infinity", s12_content: "The greatest certainty we built...", s12_sub: "Times we said 'I love you':",
        te_amo_text: "said 'I love you'", vezes: "times"
    },
    es: {
        subtitle: "Un viaje digital de nuestro amor", 
        btnProcess: "✨ Revelar Nuestra Historia", 
        label1: "Archivo de WhatsApp (.txt)", 
        label2: "Fotos de Pareja (Opcional - Máx 10)", 
        click1: "Clic para seleccionar el arquivo", 
        click2: "Clic para añadir fotos",
        trustTitle: "100% Offline y Seguro", 
        trustDesc: "Tu .txt de WhatsApp se procesa localmente en tu navegador. El pago premium es online con Pagar.me.",
        tutAndroidTitle: "Android: cómo exportar el chat",
        tutAndroidDesc: "1. Abre el chat de WhatsApp.<br>2. Toca los tres puntos en la parte superior.<br>3. Entra en <b>Más</b> y luego en <b>Exportar chat</b>.<br>4. Elige <b>Sin archivos multimedia</b>.<br>5. Guarda el archivo .txt. Si llega en .zip, extráelo antes de subirlo.",
        tutIosTitle: "iPhone: tutorial completo para exportar el chat",
        tutIosDesc: "Usa los botones de abajo para avanzar por el tutorial a tu ritmo.",
        tutIosStoryLabel: "Tutorial iPhone",
        tutIosPrev: "Volver",
        tutIosNext: "Siguiente",
        tutIosStepLabel: "Paso",
        tutIosSteps: [
            "Abre el chat de WhatsApp y toca el nombre de la persona en la parte superior.",
            "Desliza hacia abajo y toca Exportar chat.",
            "Elige Sin archivos multimedia.",
            "Toca Guardar en Archivos.",
            "Guardalo.",
            "Ahora abre la app Archivos.",
            "Entra en Recientes y toca el archivo ZIP descargado.",
            "La conversacion aparecera como un archivo TXT.",
            "Vuelve a Love Wrapped y toca para agregar el archivo.",
            "Selecciona tu conversacion exportada.",
            "Toca para generar tu Love Wrapped."
        ],
        termsLink: "Términos de Uso", privacyLink: "Política de Privacidad",
        termsTitle: "Términos de Uso", termsContent: "<p>Love Wrapped es un servicio de entretenimiento. Las métricas se basan en patrones de texto y no garantizamos exactitud absoluta.</p><p>Al pagar por el servicio Premium, aceptas el procesamiento seguro a través de Pagar.me. Dado que es un producto digital entregado instantáneamente, no ofrecemos reembolsos.</p>",
        privacyTitle: "Política de Privacidad", privacyContent: "<p>Tu privacidad es nuestra prioridad.</p><p><b>Archivo de WhatsApp:</b> todo el procesamiento del .txt se realiza en tu navegador. El contenido del chat no se envía, almacena ni lee en nuestros servidores.</p><p><b>Pagos premium:</b> si desbloqueas la versión premium, el checkout se procesa online con cifrado vía Pagar.me. No tenemos acceso a los datos completos de tu tarjeta.</p>",
        btnDownload: "📸 Descargar", btnExit: "✖️ Salir", btnPaywall: "🔓 Desbloquear Todo (1,99€)",
        introText: "Este es el resumen de nuestro amor...",
        s1_t1: "Nuestra Historia", s1_sub: "Capítulo 1", s1_copy: "Entre mensajes cotidianos y momentos inolvidables, así fue como el amor de ustedes llenó la pantalla.",
        s2_t1: "El Comienzo", s2_content: (date, author) => `El <span class="highlight">${date}</span>,<br><span class="highlight">${author}</span> envió el mensaje que abrió todo esto:`, s2_followup: "Y desde ahí la conversación nunca volvió a ser solo una conversación.",
        s3_t1: "El Crecimiento", s3_content: "De un primer mensaje a una historia completa. Hasta ahora, intercambiaron", s3_sub: "mensajes entre rutina, cariño, bromas internas y distancia.",
        s4_t1: "La Emoción", s4_title: "La distancia también habló.", s4_content: "Incluso cuando el día pesó, la sensación de extrañarse siempre encontró una forma de aparecer.", s4_sub: "El amor siguió entrando en la conversación.", s4_caption: "veces en que la falta se volvió mensaje.",
        s5_t1: "La Alegría", s5_content: "Pero no todo fue distancia. En medio de todo, también encontraron razones para reír juntos.", s5_sub: "risas repartidas por el chat.",
        s6_t1: "El Pico", s6_content: "Entre tantos días, hubo uno en el que parecía imposible parar.", s6_sub: "El chat se volvió una maratón.", s6_label: "día más intenso", s6_msgs_sub: "mensajes en solo 24 horas.",
        s7_t1: "La Sintonía", s7_content: "Toda relación tiene un ritmo. Aquí se nota quién sostuvo más el teclado.", s7_sub: "Quien más impulsó la conversación fue:",
        s8_t1: "Marcas del Chat", s8_content: "Algunas palabras aparecieron tanto que se volvieron parte de la identidad de ustedes.", s8_sub: "Las palabras que más marcan la forma en que se encuentran en el chat.",
        s9_t1: "El Símbolo", s9_content: "Si todo esto tuviera que caber en un solo símbolo, probablemente sería este.", s9_sub: "El emoji que más acompañó las conversaciones y los sentimientos.",
        s10_t1: "El Sentimiento", s10_content: "Al final quedó una certeza que se hizo más fuerte con cada mensaje.", s10_sub: "Y aparece completa en la última pantalla.",
        s11_t1: "La Jornada", s11_title: "Esta historia ya atravesó tiempo de verdad.", s11_content: "Entre el primer y el último mensaje, el amor de ustedes fue construyendo presencia, rutina y memoria.",
        s11_active_label: "días diferentes conversando", s11_span_label: "tiempo de historia", s11_range: "del primer al último capítulo del chat.",
        s12_t1: "El Infinito", s12_content: "La mayor certeza que construimos...", s12_sub: "Veces que dijimos 'Te amo':",
        te_amo_text: "dijo 'Te amo'", vezes: "veces"
    }
};

const paymentI18n = {
    pt: {
        btnPaywallWaiting: "Aguardando pagamento...",
        pixModalTitle: "Pague com Pix",
        pixModalDescription: "Se voce ja pagou antes, use o mesmo CPF ou e-mail para liberar sem pagar de novo. Se recebeu um codigo de acesso, cole aqui. Caso contrario, geramos o Pix na hora.",
        pixNameLabel: "Seu nome",
        pixEmailLabel: "Seu e-mail (opcional)",
        pixPhoneLabel: "Telefone com DDD (obrigatorio no teste)",
        pixDocumentLabel: "CPF (obrigatorio)",
        pixAccessCodeLabel: "Codigo de acesso (opcional)",
        pixNamePlaceholder: "Como voce quer aparecer no pagamento",
        pixEmailPlaceholder: "voce@email.com",
        pixPhonePlaceholder: "11999999999",
        pixDocumentPlaceholder: "Digite os 11 numeros do CPF",
        pixAccessCodePlaceholder: "Ex.: INFLUENCER-LOVE",
        pixGenerate: "Verificar acesso ou gerar Pix",
        pixGenerating: "Verificando acesso...",
        pixReadyTitle: "Pix gerado",
        pixReadyText: "Escaneie o QR Code ou copie o codigo abaixo. Quando o pagamento for aprovado, a experiencia libera sozinha.",
        pixResolverHint: "Se voce ja pagou antes, use o mesmo CPF ou e-mail. Se recebeu um codigo, cole aqui.",
        pixCopyLabel: "Codigo Pix copia e cola",
        pixAmountLabel: "Valor",
        pixExpiresLabel: "Expira em",
        pixCopyButton: "Copiar codigo Pix",
        pixCheckButton: "Ja paguei",
        pixHelpText: "Depois que o Pix for aprovado, o Love Wrapped libera sozinho.",
        pixFallback: "Nao conseguimos montar a imagem do QR agora, mas o codigo copia e cola esta logo abaixo.",
        pixPending: "Pix pendente",
        pixPaid: "Pagamento aprovado",
        pixFailed: "Pagamento nao confirmado",
        pixCopied: "Codigo Pix copiado.",
        pixStatusStillPending: "O Pix ainda esta pendente. Assim que a confirmacao chegar, a experiencia libera automaticamente.",
        pixOffline: "Servidor offline.",
        pixCreateError: "Nao foi possivel gerar o Pix agora.",
        pixMissingCode: "O servidor nao retornou o codigo Pix.",
        pixPhoneRequired: "Para gerar o Pix no ambiente de teste, informe um telefone com DDD.",
        pixDocumentRequired: "Para gerar o Pix, informe um CPF valido com 11 numeros.",
        pixAccessUnlocked: "Acesso liberado.",
        pixAccessRemembered: "Encontramos um acesso ja liberado para esses dados.",
        pixExpiresUnknown: "Aguardando retorno do servidor",
        pixResumeText: "Esse Pix ja foi gerado. Voce pode pagar por aqui e a liberacao acontece automaticamente.",
    },
    en: {
        btnPaywallWaiting: "Waiting for payment...",
        pixModalTitle: "Pay with Pix",
        pixModalDescription: "If you have paid before, use the same CPF or e-mail to unlock without paying again. If you received an access code, paste it here. Otherwise, we generate a Pix for you right away.",
        pixNameLabel: "Your name",
        pixEmailLabel: "Your e-mail (optional)",
        pixPhoneLabel: "Phone with area code (required in test mode)",
        pixDocumentLabel: "CPF (required)",
        pixAccessCodeLabel: "Access code (optional)",
        pixNamePlaceholder: "How you want to appear in the payment",
        pixEmailPlaceholder: "you@email.com",
        pixPhonePlaceholder: "5511999999999",
        pixDocumentPlaceholder: "Enter the 11 CPF digits",
        pixAccessCodePlaceholder: "Example: INFLUENCER-LOVE",
        pixGenerate: "Check access or generate Pix",
        pixGenerating: "Checking access...",
        pixReadyTitle: "Pix ready",
        pixReadyText: "Scan the QR code or copy the code below. As soon as the payment is approved, the experience unlocks automatically.",
        pixResolverHint: "If you have paid before, use the same CPF or e-mail. If you received an access code, paste it here.",
        pixCopyLabel: "Pix copy and paste code",
        pixAmountLabel: "Amount",
        pixExpiresLabel: "Expires at",
        pixCopyButton: "Copy Pix code",
        pixCheckButton: "I already paid",
        pixHelpText: "As soon as the Pix is approved, Love Wrapped unlocks automatically.",
        pixFallback: "We could not render the QR image right now, but the copy and paste code is right below.",
        pixPending: "Pix pending",
        pixPaid: "Payment approved",
        pixFailed: "Payment not confirmed",
        pixCopied: "Pix code copied.",
        pixStatusStillPending: "The Pix is still pending. As soon as confirmation arrives, the experience unlocks automatically.",
        pixOffline: "Server offline.",
        pixCreateError: "Could not generate Pix right now.",
        pixMissingCode: "The server did not return a Pix code.",
        pixPhoneRequired: "For Pix in the test environment, enter a phone number with area code.",
        pixDocumentRequired: "To generate the Pix, enter a valid CPF with 11 digits.",
        pixAccessUnlocked: "Access unlocked.",
        pixAccessRemembered: "We found a previously unlocked access for these details.",
        pixExpiresUnknown: "Waiting for server response",
        pixResumeText: "This Pix was already generated. You can pay here and the experience unlocks automatically.",
    },
    es: {
        btnPaywallWaiting: "Esperando el pago...",
        pixModalTitle: "Paga con Pix",
        pixModalDescription: "Si ya pagaste antes, usa el mismo CPF o correo para liberar sin pagar otra vez. Si recibiste un codigo de acceso, pegalo aqui. Si no, generamos el Pix al instante.",
        pixNameLabel: "Tu nombre",
        pixEmailLabel: "Tu correo (opcional)",
        pixPhoneLabel: "Telefono con codigo de area (obligatorio en prueba)",
        pixDocumentLabel: "CPF (obligatorio)",
        pixAccessCodeLabel: "Codigo de acceso (opcional)",
        pixNamePlaceholder: "Como quieres aparecer en el pago",
        pixEmailPlaceholder: "tu@email.com",
        pixPhonePlaceholder: "5511999999999",
        pixDocumentPlaceholder: "Ingresa los 11 numeros del CPF",
        pixAccessCodePlaceholder: "Ej.: INFLUENCER-LOVE",
        pixGenerate: "Verificar acceso o generar Pix",
        pixGenerating: "Verificando acceso...",
        pixReadyTitle: "Pix generado",
        pixReadyText: "Escanea el QR o copia el codigo de abajo. En cuanto el pago sea aprobado, la experiencia se libera automaticamente.",
        pixResolverHint: "Si ya pagaste antes, usa el mismo CPF o correo. Si recibiste un codigo de acceso, pegalo aqui.",
        pixCopyLabel: "Codigo Pix copia y pega",
        pixAmountLabel: "Valor",
        pixExpiresLabel: "Vence en",
        pixCopyButton: "Copiar codigo Pix",
        pixCheckButton: "Ya pague",
        pixHelpText: "En cuanto el Pix sea aprobado, Love Wrapped se libera automaticamente.",
        pixFallback: "No pudimos mostrar la imagen del QR ahora, pero el codigo copia y pega esta justo abajo.",
        pixPending: "Pix pendiente",
        pixPaid: "Pago aprobado",
        pixFailed: "Pago no confirmado",
        pixCopied: "Codigo Pix copiado.",
        pixStatusStillPending: "El Pix sigue pendiente. En cuanto llegue la confirmacion, la experiencia se libera automaticamente.",
        pixOffline: "Servidor offline.",
        pixCreateError: "No se pudo generar el Pix ahora.",
        pixMissingCode: "El servidor no devolvio un codigo Pix.",
        pixPhoneRequired: "Para generar el Pix en el entorno de prueba, ingresa un telefono con codigo de area.",
        pixDocumentRequired: "Para generar el Pix, ingresa un CPF valido con 11 digitos.",
        pixAccessUnlocked: "Acceso liberado.",
        pixAccessRemembered: "Encontramos un acceso ya liberado para estos datos.",
        pixExpiresUnknown: "Esperando respuesta del servidor",
        pixResumeText: "Este Pix ya fue generado. Puedes pagar por aqui y la experiencia se liberara automaticamente.",
    }
};

function isLocalTestHost() {
    const host = window.location.hostname || '';

    if (window.location.protocol === 'file:') return true;
    if (['localhost', '127.0.0.1', '0.0.0.0'].includes(host)) return true;
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return true;
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return true;

    const private172 = host.match(/^172\.(\d{1,3})\.\d{1,3}\.\d{1,3}$/);
    return !!(private172 && Number(private172[1]) >= 16 && Number(private172[1]) <= 31);
}

function applyTestModeUI() {
    const premiumCta = document.querySelector('#premiumContainer .btn-primary');
    if (!premiumCta) return;

    const labels = {
        pt: { test: 'Entrar no modo teste', normal: 'Ver Experiencia Completa' },
        en: { test: 'Enter Test Mode', normal: 'See Full Experience' },
        es: { test: 'Entrar en modo prueba', normal: 'Ver experiencia completa' }
    };
    const copy = labels[currentLang] || labels.pt;

    premiumCta.innerText = isTestMode ? copy.test : copy.normal;
}

function getBackendBaseUrl() {
    const configuredBaseUrl =
        window.__LOVE_WRAPPED_BACKEND_URL__ ||
        document.documentElement?.dataset?.backendUrl ||
        '';

    if (configuredBaseUrl) {
        return String(configuredBaseUrl).replace(/\/+$/, '');
    }

    if (!isLocalTestHost()) {
        return '';
    }

    const host = window.location.hostname || '127.0.0.1';
    const protocol = window.location.protocol === 'https:' ? 'https:' : 'http:';
    return `${protocol}//${host}:4242`;
}

function paymentText(key) {
    const bundle = paymentI18n[currentLang] || paymentI18n.pt;
    return bundle[key] ?? paymentI18n.pt[key] ?? key;
}

function safeJsonParse(value, fallback = null) {
    try {
        return value ? JSON.parse(value) : fallback;
    } catch (err) {
        return fallback;
    }
}

function getStoredPixPayment() {
    return safeJsonParse(localStorage.getItem(PAYMENT_PIX_STORAGE_KEY), null);
}

function savePixPayment(data) {
    latestPixPayment = { ...(latestPixPayment || {}), ...(data || {}) };
    localStorage.setItem(PAYMENT_PIX_STORAGE_KEY, JSON.stringify(latestPixPayment));
    const pollingToken = latestPixPayment.order_id || latestPixPayment.order_code;
    if (pollingToken) {
        localStorage.setItem(PAYMENT_ORDER_STORAGE_KEY, pollingToken);
    }
    return latestPixPayment;
}

function clearPixPaymentState() {
    latestPixPayment = null;
    localStorage.removeItem(PAYMENT_PIX_STORAGE_KEY);
    localStorage.removeItem(PAYMENT_ORDER_STORAGE_KEY);
}

function getPixCustomerDraft() {
    return safeJsonParse(localStorage.getItem(PAYMENT_PIX_CUSTOMER_STORAGE_KEY), {}) || {};
}

function savePixCustomerDraft() {
    const draft = {
        name: document.getElementById('pixCustomerName')?.value?.trim() || '',
        email: document.getElementById('pixCustomerEmail')?.value?.trim() || '',
        phone: document.getElementById('pixCustomerPhone')?.value?.trim() || '',
        document: document.getElementById('pixCustomerDocument')?.value?.trim() || '',
        accessCode: document.getElementById('pixAccessCode')?.value?.trim() || '',
    };
    localStorage.setItem(PAYMENT_PIX_CUSTOMER_STORAGE_KEY, JSON.stringify(draft));
    return draft;
}

function applyPixCustomerDraft() {
    const draft = getPixCustomerDraft();
    const nameInput = document.getElementById('pixCustomerName');
    const emailInput = document.getElementById('pixCustomerEmail');
    const phoneInput = document.getElementById('pixCustomerPhone');
    const documentInput = document.getElementById('pixCustomerDocument');
    const accessCodeInput = document.getElementById('pixAccessCode');
    if (nameInput) nameInput.value = draft.name || '';
    if (emailInput) emailInput.value = draft.email || '';
    if (phoneInput) phoneInput.value = draft.phone || '';
    if (documentInput) documentInput.value = draft.document || '';
    if (accessCodeInput) accessCodeInput.value = draft.accessCode || '';
}

function normalizePixDocument(value) {
    return String(value || '').replace(/\D/g, '');
}

function normalizePixEmail(value) {
    return String(value || '').trim().toLowerCase();
}

function normalizePixPhone(value) {
    let normalized = String(value || '').replace(/\D/g, '');
    if (normalized.startsWith('55') && normalized.length >= 12) {
        normalized = normalized.slice(2);
    }
    return normalized;
}

function normalizePixAccessCode(value) {
    return String(value || '').trim().toUpperCase().replace(/\s+/g, '').replace(/[^A-Z0-9_-]/g, '');
}

function normalizePixCustomerDraft(draft) {
    return {
        ...draft,
        email: normalizePixEmail(draft?.email),
        phone: normalizePixPhone(draft?.phone),
        document: normalizePixDocument(draft?.document),
        accessCode: normalizePixAccessCode(draft?.accessCode),
    };
}

function validatePixCustomerDraft(draft) {
    const normalizedDraft = normalizePixCustomerDraft(draft);
    const document = normalizedDraft.document;
    const phone = normalizedDraft.phone;
    if (document.length !== 11) {
        throw new Error(paymentText('pixDocumentRequired'));
    }
    if (phone.length !== 10 && phone.length !== 11) {
        throw new Error(paymentText('pixPhoneRequired'));
    }
    return normalizedDraft;
}

async function resolvePremiumAccess(draft) {
    const normalizedDraft = normalizePixCustomerDraft(draft);
    const response = await fetch(`${getBackendBaseUrl()}/resolver-acesso`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            customer: {
                name: normalizedDraft.name || '',
                email: normalizedDraft.email || '',
                document: normalizedDraft.document || '',
            },
            access_code: normalizedDraft.accessCode || '',
        }),
    });
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || paymentText('pixCreateError'));
    }
    return data;
}

function getResolvedAccessMessage(result) {
    if (result?.source === 'entitlement' || result?.source === 'previous_payment') {
        return paymentText('pixAccessRemembered');
    }
    return paymentText('pixAccessUnlocked');
}

function unlockPremiumAccess() {
    clearPixPaymentState();
    closePixModal();
    enterPremiumAfterPayment();
}

function validatePixCustomerDraftForUnlock(draft) {
    const document = normalizePixDocument(draft?.document);
    const email = normalizePixEmail(draft?.email);
    const accessCode = normalizePixAccessCode(draft?.accessCode);
    return { document, email, accessCode };
}

function showPixFormStep() {
    const formStep = document.getElementById('pixFormStep');
    const resultStep = document.getElementById('pixResultStep');
    if (formStep) formStep.style.display = 'grid';
    if (resultStep) resultStep.style.display = 'none';
}

function showPixResultStep() {
    const formStep = document.getElementById('pixFormStep');
    const resultStep = document.getElementById('pixResultStep');
    if (formStep) formStep.style.display = 'none';
    if (resultStep) resultStep.style.display = 'grid';
}

function getCurrentLocale() {
    if (currentLang === 'en') return 'en-US';
    if (currentLang === 'es') return 'es-ES';
    return 'pt-BR';
}

function formatCurrencyCents(value) {
    const cents = Number(value || 0);
    return new Intl.NumberFormat(getCurrentLocale(), {
        style: 'currency',
        currency: 'BRL',
    }).format(cents / 100);
}

function formatPixExpiration(value) {
    if (!value) return paymentText('pixExpiresUnknown');
    const parsed = new Date(value);
    if (Number.isNaN(parsed.getTime())) return String(value);
    return parsed.toLocaleString(getCurrentLocale(), {
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function updatePaywallButtonState(forcePending = false) {
    const btn = document.getElementById('btn-paywall');
    if (!btn) return;

    const hasPendingPayment = !isTestMode && (forcePending || !!localStorage.getItem(PAYMENT_ORDER_STORAGE_KEY));
    if (hasPendingPayment) {
        btn.innerText = paymentText('btnPaywallWaiting');
        btn.disabled = true;
        return;
    }

    btn.innerText = i18n[currentLang].btnPaywall;
    btn.disabled = false;
}

function openPixModal() {
    const modal = document.getElementById('pixModal');
    if (!modal) return;
    modal.style.display = 'flex';
}

function closePixModal() {
    const modal = document.getElementById('pixModal');
    if (!modal) return;
    modal.style.display = 'none';
}

function getPixImageSource(paymentData) {
    if (!paymentData) return '';
    if (paymentData.qr_code_url) return paymentData.qr_code_url;
    if (paymentData.qr_code_base64) {
        return String(paymentData.qr_code_base64).startsWith('data:image')
            ? paymentData.qr_code_base64
            : `data:image/png;base64,${paymentData.qr_code_base64}`;
    }
    return '';
}

function updatePixStatusUI(status) {
    const pill = document.getElementById('pixStatusPill');
    const statusText = document.getElementById('pixStatusText');
    const helpText = document.getElementById('pixHelpText');
    if (!pill) return;

    const normalized = String(status || '').toLowerCase();
    pill.classList.remove('is-paid', 'is-failed');

    if (normalized === 'paid') {
        pill.classList.add('is-paid');
        pill.innerText = paymentText('pixPaid');
        if (statusText) statusText.innerText = paymentText('pixReadyText');
        if (helpText) helpText.innerText = paymentText('pixHelpText');
        return;
    }

    if (['failed', 'canceled', 'cancelled', 'refused'].includes(normalized)) {
        pill.classList.add('is-failed');
        pill.innerText = paymentText('pixFailed');
        if (statusText) statusText.innerText = paymentText('pixStatusStillPending');
        if (helpText) helpText.innerText = paymentText('pixHelpText');
        return;
    }

    pill.innerText = paymentText('pixPending');
    if (statusText) statusText.innerText = paymentText('pixReadyText');
    if (helpText) helpText.innerText = paymentText('pixHelpText');
}

function renderPixPayment(paymentData, persist = true) {
    if (!paymentData) return;

    const normalized = persist ? savePixPayment(paymentData) : { ...(latestPixPayment || {}), ...paymentData };
    latestPixPayment = normalized;

    showPixResultStep();
    openPixModal();

    const qrImage = document.getElementById('pixQrImage');
    const qrFallback = document.getElementById('pixQrFallback');
    const copyField = document.getElementById('pixCopyPasteCode');
    const copyBtn = document.getElementById('btnCopyPixCode');
    const amountValue = document.getElementById('pixAmountValue');
    const expiresValue = document.getElementById('pixExpiresValue');
    const imageSource = getPixImageSource(normalized);
    const qrCodeText = normalized.qr_code_text || '';

    if (qrImage) {
        if (imageSource) {
            qrImage.src = imageSource;
            qrImage.style.display = 'block';
        } else {
            qrImage.removeAttribute('src');
            qrImage.style.display = 'none';
        }
    }

    if (qrFallback) {
        qrFallback.innerText = paymentText('pixFallback');
        qrFallback.style.display = imageSource ? 'none' : 'block';
    }

    if (copyField) copyField.value = qrCodeText;
    if (copyBtn) copyBtn.disabled = !qrCodeText;
    if (amountValue) amountValue.innerText = formatCurrencyCents(normalized.amount || 0);
    if (expiresValue) expiresValue.innerText = formatPixExpiration(normalized.expires_at);

    updatePixStatusUI(normalized.status || 'pending');
    updatePaywallButtonState(!!(normalized.order_id || normalized.order_code));
}

function stopPaymentStatusPolling() {
    if (paymentStatusPoll) {
        clearInterval(paymentStatusPoll);
        paymentStatusPoll = null;
    }
}

function enterPremiumAfterPayment() {
    stopPaymentStatusPolling();
    clearPixPaymentState();
    closePixModal();
    if (!statsData) {
        const savedData = localStorage.getItem('loveWrappedData');
        if (savedData) statsData = JSON.parse(savedData);
    }
    clearTimeout(slideInterval);
    isPaused = true;
    isPremium = true;
    document.body.classList.add('pago');
    document.getElementById('storyOverlay').style.display = 'none';
    document.getElementById('uploadContainer').style.display = 'none';
    document.getElementById('premiumContainer').style.display = 'flex';
    updatePaywallButtonState(false);
}

async function checkPaymentStatus(orderCode) {
    const response = await fetch(`${getBackendBaseUrl()}/status-pagamento?order_code=${encodeURIComponent(orderCode)}`);
    const data = await response.json();
    if (!response.ok) {
        throw new Error(data.error || 'Nao foi possivel consultar o pagamento.');
    }
    return data;
}

function startPaymentStatusPolling(orderCode, buttonToReset) {
    stopPaymentStatusPolling();
    if (!orderCode) return;
    localStorage.setItem(PAYMENT_ORDER_STORAGE_KEY, orderCode);
    updatePaywallButtonState(true);

    const pollPayment = async () => {
        try {
            const data = await checkPaymentStatus(orderCode);
            const currentPayment = latestPixPayment || getStoredPixPayment() || {};
            const currentToken = currentPayment.order_id || currentPayment.order_code;
            if (currentToken === orderCode) {
                renderPixPayment({ ...currentPayment, status: data.status }, true);
            }
            if (data.approved) {
                if (buttonToReset) {
                    buttonToReset.innerText = i18n[currentLang].btnPaywall;
                    buttonToReset.disabled = false;
                }
                enterPremiumAfterPayment();
            }
        } catch (err) {
            console.error(err);
        }
    };

    pollPayment();
    paymentStatusPoll = setInterval(pollPayment, 4000);
}

async function refreshPixStatus(manual = false) {
    const currentPayment = latestPixPayment || getStoredPixPayment();
    const pollingToken = currentPayment?.order_id || currentPayment?.order_code;
    if (!pollingToken) return;

    try {
        const data = await checkPaymentStatus(pollingToken);
        renderPixPayment({ ...currentPayment, status: data.status }, true);
        if (data.approved) {
            enterPremiumAfterPayment();
            return;
        }
        if (manual) {
            alert(paymentText('pixStatusStillPending'));
        }
    } catch (err) {
        console.error(err);
        if (manual) {
            alert(err.message || paymentText('pixOffline'));
        }
    }
}

async function verificarPixAgora() {
    await refreshPixStatus(true);
}

async function copiarPixCode() {
    const code = document.getElementById('pixCopyPasteCode')?.value?.trim();
    if (!code) {
        alert(paymentText('pixMissingCode'));
        return;
    }

    try {
        await navigator.clipboard.writeText(code);
        alert(paymentText('pixCopied'));
    } catch (err) {
        const field = document.getElementById('pixCopyPasteCode');
        if (field) {
            field.focus();
            field.select();
        }
        alert(paymentText('pixCopied'));
    }
}

async function gerarPixPremium() {
    const createButton = document.getElementById('btnCreatePix');
    const paywallButton = document.getElementById('btn-paywall');
    const originalText = paymentText('pixGenerate');
    const draft = savePixCustomerDraft();
    const unlockCandidate = validatePixCustomerDraftForUnlock(draft);
    let customer;

    if (unlockCandidate.document || unlockCandidate.email || unlockCandidate.accessCode) {
        try {
            const accessResolution = await resolvePremiumAccess(draft);
            if (accessResolution?.approved) {
                alert(getResolvedAccessMessage(accessResolution));
                unlockPremiumAccess();
                return;
            }
        } catch (err) {
            console.warn('[LOVE WRAPPED] nao foi possivel resolver acesso previamente:', err);
        }
    }

    try {
        customer = validatePixCustomerDraft(draft);
    } catch (err) {
        alert(err.message || paymentText('pixDocumentRequired'));
        return;
    }

    if (createButton) {
        createButton.innerText = paymentText('pixGenerating');
        createButton.disabled = true;
    }

    localStorage.setItem('loveWrappedData', JSON.stringify(statsData));

    try {
        const response = await fetch(`${getBackendBaseUrl()}/criar-pagamento`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ customer }),
        });
        const data = await response.json();
        if (!response.ok) {
            throw new Error(data.error || paymentText('pixCreateError'));
        }
        if (!(data.order_id || data.order_code)) {
            throw new Error(paymentText('pixCreateError'));
        }
        if (!(data.qr_code_text || data.qr_code_url || data.qr_code_base64)) {
            throw new Error(paymentText('pixMissingCode'));
        }

        renderPixPayment(data, true);
        startPaymentStatusPolling(data.order_id || data.order_code, paywallButton);
    } catch (err) {
        console.error(err);
        alert(err.message || paymentText('pixCreateError'));
    } finally {
        if (createButton) {
            createButton.innerText = originalText;
            createButton.disabled = false;
        }
    }
}

function escapeHtml(value = '') {
    return String(value).replace(/[&<>"']/g, char => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    }[char]));
}

function renderIphoneTutorialStory() {
    const image = document.getElementById('iphoneTutorialImage');
    const caption = document.getElementById('iphoneTutorialCaption');
    const counter = document.getElementById('iphoneTutorialCounter');
    const progress = document.getElementById('iphoneTutorialProgress');
    const prevBtn = document.getElementById('iphoneTutorialPrev');
    const nextBtn = document.getElementById('iphoneTutorialNext');
    const label = document.getElementById('t-tut-ios-story-label');
    if (!image || !caption || !counter || !progress || !prevBtn || !nextBtn) return;

    const t = i18n[currentLang] || i18n.pt;
    const steps = Array.isArray(t.tutIosSteps) ? t.tutIosSteps : [];
    const stepLabel = t.tutIosStepLabel || 'Step';
    const total = steps.length || 1;

    iphoneTutorialIndex = Math.min(Math.max(iphoneTutorialIndex, 0), total - 1);

    if (label) label.innerText = t.tutIosStoryLabel || 'iPhone tutorial';
    image.src = `iphone/${iphoneTutorialIndex + 1}.jpeg`;
    image.alt = `${stepLabel} ${iphoneTutorialIndex + 1}: ${steps[iphoneTutorialIndex] || ''}`;
    caption.innerText = steps[iphoneTutorialIndex] || '';
    counter.innerText = `${String(iphoneTutorialIndex + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;

    progress.innerHTML = steps.map((_, index) => {
        const stateClass = index < iphoneTutorialIndex ? 'is-done' : index === iphoneTutorialIndex ? 'is-active' : '';
        return `<button type="button" class="tutorial-progress-step ${stateClass}" onclick="jumpIphoneTutorial(${index})" aria-label="${stepLabel} ${index + 1}"></button>`;
    }).join('');

    prevBtn.innerText = t.tutIosPrev || 'Back';
    nextBtn.innerText = t.tutIosNext || 'Next';
    prevBtn.disabled = iphoneTutorialIndex === 0;
    nextBtn.disabled = iphoneTutorialIndex === total - 1;
}

function changeIphoneTutorial(direction) {
    const t = i18n[currentLang] || i18n.pt;
    const steps = Array.isArray(t.tutIosSteps) ? t.tutIosSteps : [];
    const lastIndex = Math.max(steps.length - 1, 0);
    iphoneTutorialIndex = Math.min(Math.max(iphoneTutorialIndex + direction, 0), lastIndex);
    renderIphoneTutorialStory();
}

function jumpIphoneTutorial(index) {
    iphoneTutorialIndex = index;
    renderIphoneTutorialStory();
}


document.addEventListener('DOMContentLoaded', () => {
    changeLanguage();
    applyPixCustomerDraft();
    
    const urlParams = new URLSearchParams(window.location.search);
    const modeParam = (urlParams.get('modo') || urlParams.get('teste') || '').toLowerCase();
    isTestMode = FORCE_DEV_MODE || ['1', 'true', 'on', 'teste'].includes(modeParam);
    applyTestModeUI();
    if (urlParams.get('pagamento') === 'aprovado') {
        const savedData = localStorage.getItem('loveWrappedData');
        if (savedData) {
            statsData = JSON.parse(savedData);
            window.history.replaceState({}, document.title, window.location.pathname);
            enterPremiumAfterPayment();
        }
    }

    latestPixPayment = getStoredPixPayment();
    const pendingOrderCode = localStorage.getItem(PAYMENT_ORDER_STORAGE_KEY);
    const pendingToken = latestPixPayment?.order_id || latestPixPayment?.order_code;
    if (pendingOrderCode && pendingToken && !isTestMode) {
        renderPixPayment(latestPixPayment, false);
        startPaymentStatusPolling(pendingOrderCode, null);
    }

    updatePaywallButtonState(false);
});

function getSlideDuration(index) {
    return slideDurations[index] || 4400;
}

function parseChatDateValue(dateStr) {
    if (!dateStr) return null;

    const normalized = dateStr.replace(/[.\-]/g, '/');
    const parts = normalized.split('/');
    if (parts.length !== 3) return null;

    const day = Number(parts[0]);
    const month = Number(parts[1]);
    let year = Number(parts[2]);

    if (!day || !month || Number.isNaN(year)) return null;
    if (parts[2].length === 2) year += year >= 70 ? 1900 : 2000;

    const parsed = new Date(year, month - 1, day);
    if (Number.isNaN(parsed.getTime())) return null;
    return parsed;
}

function formatConversationSpan(totalDays) {
    const safeDays = Math.max(1, Number(totalDays) || 1);
    const years = Math.floor(safeDays / 365);
    const months = Math.floor((safeDays % 365) / 30);
    const days = safeDays - (years * 365) - (months * 30);
    const parts = [];

    const labels = {
        pt: {
            year: ['ano', 'anos'],
            month: ['mês', 'meses'],
            day: ['dia', 'dias'],
            join: ' e '
        },
        en: {
            year: ['year', 'years'],
            month: ['month', 'months'],
            day: ['day', 'days'],
            join: ' and '
        },
        es: {
            year: ['año', 'años'],
            month: ['mes', 'meses'],
            day: ['día', 'días'],
            join: ' y '
        }
    };

    const copy = labels[currentLang] || labels.pt;
    const pushPart = (value, [singular, plural]) => {
        if (!value) return;
        parts.push(`${value} ${value === 1 ? singular : plural}`);
    };

    pushPart(years, copy.year);
    pushPart(months, copy.month);

    if (!parts.length || (!years && !months)) pushPart(days, copy.day);
    else if (days && parts.length < 2) pushPart(days, copy.day);

    return parts.join(copy.join);
}

function formatConversationRange(stats) {
    if (!stats?.data_inicio || !stats?.data_fim) return '';

    if (currentLang === 'en') {
        return `From ${stats.data_inicio} to ${stats.data_fim}. A story spanning ${formatCount(stats.dias_conversa_total)} days.`;
    }

    if (currentLang === 'es') {
        return `Del ${stats.data_inicio} al ${stats.data_fim}. Una historia de ${formatCount(stats.dias_conversa_total)} días.`;
    }

    return `De ${stats.data_inicio} até ${stats.data_fim}. Uma história que atravessou ${formatCount(stats.dias_conversa_total)} dias.`;
}

function formatCount(value) {
    return Math.round(value).toLocaleString(currentLang);
}

function setCountTarget(id, value) {
    const el = document.getElementById(id);
    if (!el) return;
    el.dataset.countTarget = String(Math.max(0, value || 0));
    el.textContent = '0';
}

function buildProgressBars() {
    const bar = document.getElementById('progressBar');
    const totalBars = isPremium ? totalSlides : 4;
    bar.innerHTML = '';
    for (let i = 1; i <= totalBars; i++) {
        bar.innerHTML += `<div class="progress-chunk"><div class="progress-fill" id="fill-${i}"></div></div>`;
    }
}

function getSortedSenders() {
    return Object.entries(statsData.senders || {}).sort((a, b) => b[1].total - a[1].total);
}

function truncateMessage(text, max = 96) {
    if (!text) return '...';
    return text.length > max ? `${text.substring(0, max)}...` : text;
}

function populateStoryContent() {
    if (!statsData) return;

    const t = i18n[currentLang];
    const autores = Object.keys(statsData.senders || {});
    const casal = autores.length >= 2 ? `${autores[0]}\n&\n${autores[1]}` : (autores[0] || 'Vocês');
    const primeiraMensagem = truncateMessage(statsData.primeira.txt);
    const senders = getSortedSenders();
    const maxTotal = senders[0]?.[1].total || 1;

    document.getElementById('storyIntroText').innerText = t.introText;

    document.getElementById('s1-t1').innerText = t.s1_t1;
    document.getElementById('s1-sub').innerText = t.s1_sub;
    document.getElementById('s1-casal').innerText = casal;
    document.getElementById('s1-copy').innerText = t.s1_copy;

    document.getElementById('s2-t1').innerText = t.s2_t1;
    document.getElementById('s2-content').innerHTML = t.s2_content(statsData.primeira.data, statsData.primeira.autor);
    document.getElementById('s2-author').innerText = statsData.primeira.autor || '...';
    document.getElementById('s2-primeira-msg').innerText = primeiraMensagem;
    document.getElementById('s2-date').innerText = statsData.primeira.data || '';
    document.getElementById('s2-followup').innerText = t.s2_followup;

    document.getElementById('s3-t1').innerText = t.s3_t1;
    document.getElementById('s3-content').innerText = t.s3_content;
    document.getElementById('s3-sub').innerText = t.s3_sub;
    setCountTarget('s3-total', statsData.total);

    document.getElementById('s4-t1').innerText = t.s4_t1;
    document.getElementById('s4-title').innerText = t.s4_title;
    document.getElementById('s4-content').innerText = t.s4_content;
    document.getElementById('s4-sub').innerText = t.s4_sub;
    document.getElementById('s4-caption').innerText = t.s4_caption;
    document.getElementById('s4-label').innerText = currentLang === 'en' ? 'Missing' : (currentLang === 'es' ? 'Extrañarse' : 'Saudade');
    setCountTarget('s4-saudade', statsData.saudade);

    document.getElementById('s5-t1').innerText = t.s5_t1;
    document.getElementById('s5-content').innerText = t.s5_content;
    document.getElementById('s5-sub').innerText = t.s5_sub;
    setCountTarget('s5-risadas', statsData.risadas);

    document.getElementById('s6-t1').innerText = t.s6_t1;
    document.getElementById('s6-content').innerText = t.s6_content;
    document.getElementById('s6-sub').innerText = t.s6_sub;
    document.getElementById('s6-label').innerText = t.s6_label;
    document.getElementById('s6-dia').innerText = statsData.dia_intenso || '...';
    document.getElementById('s6-msgs-sub').innerText = t.s6_msgs_sub;
    setCountTarget('s6-msgs', statsData.dia_intenso_qtd);

    document.getElementById('s7-t1').innerText = t.s7_t1;
    document.getElementById('s7-content').innerText = t.s7_content;
    document.getElementById('s7-winner').innerText = statsData.quem_fala;
    document.getElementById('s7-sub').innerText = t.s7_sub;
    document.getElementById('s7-bars').innerHTML = senders.map(([name, data]) => {
        const width = Math.max(14, (data.total / maxTotal) * 100);
        return `<div class="compare-row animate-item">
            <div class="compare-header">
                <span>${name}</span>
                <strong data-count-target="${data.total}">0</strong>
            </div>
            <div class="compare-track"><div class="compare-fill" style="width:${width}%"></div></div>
        </div>`;
    }).join('');

    document.getElementById('s8-t1').innerText = t.s8_t1;
    document.getElementById('s8-content').innerText = t.s8_content;
    document.getElementById('s8-sub').innerText = t.s8_sub;
    document.getElementById('s8-palavras').innerHTML = statsData.top_words.map(word => `<div class="word-item animate-item">#${word.toUpperCase()}</div>`).join('');

    document.getElementById('s9-t1').innerText = t.s9_t1;
    document.getElementById('s9-content').innerText = t.s9_content;
    document.getElementById('s9-emoji').innerText = statsData.top_emoji;
    document.getElementById('s9-sub').innerText = t.s9_sub;

    document.getElementById('s10-t1').innerText = t.s10_t1;
    document.getElementById('s10-content').innerText = t.s10_content;
    document.getElementById('s10-sub').innerText = t.s10_sub;

    document.getElementById('s11-t1').innerText = t.s11_t1;
    document.getElementById('s11-title').innerText = t.s11_title;
    document.getElementById('s11-content').innerText = t.s11_content;
    document.getElementById('s11-active-label').innerText = t.s11_active_label;
    document.getElementById('s11-span-label').innerText = t.s11_span_label;
    document.getElementById('s11-span').innerText = formatConversationSpan(statsData.dias_conversa_total);
    document.getElementById('s11-range').innerText = formatConversationRange(statsData);
    setCountTarget('s11-active-days', statsData.dias_ativos);

    document.getElementById('s12-t1').innerText = t.s12_t1;
    document.getElementById('s12-content').innerText = t.s12_content;
    document.getElementById('s12-sub').innerText = t.s12_sub;
    setCountTarget('s12-total-amo', statsData.te_amo);

    document.getElementById('s12-detalhes').innerHTML = Object.entries(statsData.senders).sort((a, b) => b[1].amo - a[1].amo).map(([nome, info]) => {
        return `<div class="detail-item animate-item">
            <span class="detail-name">${nome}</span>
            <span class="detail-count" data-count-target="${info.amo}" data-suffix="× ❤️">0× ❤️</span>
        </div>`;
    }).join('');
}

function killManagedAnimation(target) {
    if (!target || !target._animationTimeline) return;
    target._animationTimeline.kill();
    target._animationTimeline = null;
}

function animateCountElement(el) {
    if (!el || typeof gsap === 'undefined') return;

    const target = Number(el.dataset.countTarget || 0);
    const suffix = el.dataset.suffix || '';
    const tweenTarget = { value: 0 };

    gsap.killTweensOf(tweenTarget);
    el.textContent = suffix ? `0${suffix}` : '0';
    gsap.to(tweenTarget, {
        value: target,
        duration: 1.15,
        ease: 'power2.out',
        onUpdate: () => {
            const formatted = formatCount(tweenTarget.value);
            el.textContent = `${formatted}${suffix}`;
        }
    });
}

function primeStoryIntroForAnimation() {
    const intro = document.getElementById('storyIntro');
    if (!intro || typeof gsap === 'undefined') return intro;

    const introChildren = intro.querySelectorAll('.story-intro-kicker, .story-intro-text');

    killManagedAnimation(intro);
    gsap.killTweensOf(intro);
    gsap.killTweensOf(introChildren);

    intro.style.display = 'flex';
    gsap.set(intro, { autoAlpha: 1 });
    gsap.set(introChildren, { opacity: 0, y: 30 });
    return intro;
}

function buildStoryIntroTimeline(options = {}) {
    const intro = document.getElementById('storyIntro');
    if (!intro || typeof gsap === 'undefined') return null;

    const { paused = true, includeFadeOut = false, onComplete } = options;
    const introChildren = intro.querySelectorAll('.story-intro-kicker, .story-intro-text');
    const timeline = gsap.timeline({
        paused,
        defaults: { ease: 'power3.out' },
        onComplete: () => {
            intro._animationTimeline = null;
            if (onComplete) onComplete();
        }
    });

    timeline.to(introChildren, {
        opacity: 1,
        y: 0,
        duration: 1,
        stagger: 0.1
    }, 0);

    if (includeFadeOut) {
        timeline.to(intro, {
            autoAlpha: 0,
            duration: 0.8,
            ease: 'power2.inOut'
        }, 2.15);
    }

    intro._animationTimeline = timeline;
    return timeline;
}

function primeSlideForAnimation(slideEl) {
    if (!slideEl || typeof gsap === 'undefined') return;

    const revealItems = slideEl.querySelectorAll('.animate-item');
    const shellItems = slideEl.querySelectorAll('#exportCard, #premiumActions');
    const bubbles = slideEl.querySelectorAll('.chat-bubble');
    const bars = slideEl.querySelectorAll('.compare-fill');

    killManagedAnimation(slideEl);
    gsap.killTweensOf(revealItems);
    gsap.killTweensOf(shellItems);
    gsap.killTweensOf(bubbles);
    gsap.killTweensOf(bars);

    gsap.set(revealItems, { autoAlpha: 0, y: 30 });
    gsap.set(shellItems, { autoAlpha: 0, y: 24 });

    bubbles.forEach((bubble) => {
        const fromX = bubble.classList.contains('outgoing') ? 45 : -45;
        gsap.set(bubble, { autoAlpha: 0, x: fromX, y: 24 });
    });

    bars.forEach((bar) => {
        gsap.set(bar, { scaleX: 0 });
    });

    slideEl.querySelectorAll('[data-count-target]').forEach((el) => {
        const suffix = el.dataset.suffix || '';
        el.textContent = suffix ? `0${suffix}` : '0';
    });
}

function buildSlideAnimationTimeline(slideEl, options = {}) {
    if (!slideEl || typeof gsap === 'undefined') return null;

    const { paused = true, includeConfetti = false, confettiAt = 0.58 } = options;
    const revealItems = Array.from(slideEl.querySelectorAll('.animate-item'));
    const shellItems = Array.from(slideEl.querySelectorAll('#exportCard, #premiumActions'));
    const bubbles = Array.from(slideEl.querySelectorAll('.chat-bubble'));
    const bars = Array.from(slideEl.querySelectorAll('.compare-fill'));
    const countItems = Array.from(slideEl.querySelectorAll('[data-count-target]'));

    killManagedAnimation(slideEl);

    const timeline = gsap.timeline({
        paused,
        defaults: { ease: 'power3.out' },
        onComplete: () => {
            slideEl._animationTimeline = null;
        }
    });

    if (shellItems.length) {
        timeline.to(shellItems, {
            autoAlpha: 1,
            y: 0,
            duration: 0.72,
            stagger: 0.08
        }, 0);
    }

    if (revealItems.length) {
        timeline.to(revealItems, {
            autoAlpha: 1,
            y: 0,
            duration: 0.8,
            stagger: 0.08
        }, 0.05);
    }

    bubbles.forEach((bubble, index) => {
        timeline.to(bubble, {
            autoAlpha: 1,
            x: 0,
            y: 0,
            duration: 0.75
        }, 0.22 + (index * 0.12));
    });

    bars.forEach((bar, index) => {
        timeline.to(bar, {
            scaleX: 1,
            duration: 0.85
        }, 0.25 + (index * 0.12));
    });

    countItems.forEach((el, index) => {
        const target = Number(el.dataset.countTarget || 0);
        const suffix = el.dataset.suffix || '';
        const state = { value: 0 };

        timeline.to(state, {
            value: target,
            duration: 1.15,
            ease: 'power2.out',
            onStart: () => {
                el.textContent = suffix ? `0${suffix}` : '0';
            },
            onUpdate: () => {
                el.textContent = `${formatCount(state.value)}${suffix}`;
            }
        }, 0.18 + (index * 0.08));
    });

    if (includeConfetti && slideEl.id === 'slide12') {
        timeline.call(() => {
            launchConfetti();
        }, null, confettiAt);
    }

    slideEl._animationTimeline = timeline;
    return timeline;
}

function animateSlideContent(slideEl, options = {}) {
    if (!slideEl || typeof gsap === 'undefined') return;

    const timeline = buildSlideAnimationTimeline(slideEl, {
        paused: true,
        includeConfetti: options.includeConfetti !== false,
        confettiAt: options.confettiAt
    });

    if (timeline) timeline.play(0);
}

function updateStoryChrome() {
    const paywallActive = document.getElementById('slidePaywall').classList.contains('active');
    const introVisible = document.getElementById('storyIntro').style.display === 'flex';

    if (introVisible) {
        document.getElementById('storyControls').style.display = 'none';
        document.getElementById('progressBar').style.display = 'none';
        document.getElementById('navLeft').style.display = 'none';
        document.getElementById('navRight').style.display = 'none';
        return;
    }

    if (paywallActive) {
        document.getElementById('storyControls').style.display = 'none';
        document.getElementById('progressBar').style.display = 'none';
        document.getElementById('navLeft').style.display = 'block';
        document.getElementById('navRight').style.display = 'none';
        return;
    }

    document.getElementById('storyControls').style.display = 'flex';
    document.getElementById('progressBar').style.display = currentSlide < totalSlides ? 'flex' : 'none';
    document.getElementById('navLeft').style.display = currentSlide > 1 ? 'block' : 'none';
    document.getElementById('navRight').style.display = currentSlide < totalSlides ? 'block' : 'none';
}

function transitionToElement(nextEl, direction = 1, onComplete) {
    const currentEl = document.querySelector('.slide.active');

    if (!nextEl || isTransitioning) return;
    primeSlideForAnimation(nextEl);

    if (!currentEl || currentEl === nextEl) {
        document.querySelectorAll('.slide').forEach(slide => slide.classList.remove('active'));
        nextEl.classList.add('active');
        gsap.set(nextEl, { autoAlpha: 1, x: 0 });
        animateSlideContent(nextEl);
        updateStoryChrome();
        if (onComplete) onComplete();
        return;
    }

    isTransitioning = true;
    killManagedAnimation(currentEl);

    const nextStartX = direction > 0 ? 36 : -36;
    const currentEndX = direction > 0 ? -22 : 22;

    gsap.set(currentEl, { zIndex: 1, force3D: true, scale: 1, x: 0, autoAlpha: 1 });
    nextEl.classList.add('active');
    gsap.set(nextEl, { autoAlpha: 1, x: nextStartX, scale: 1.012, zIndex: 2, force3D: true });

    gsap.timeline({
        defaults: { duration: 0.72, ease: 'power2.inOut' },
        onComplete: () => {
            currentEl.classList.remove('active');
            gsap.set(currentEl, { autoAlpha: 0, x: 0, scale: 1, zIndex: 0 });
            gsap.set(nextEl, { x: 0, scale: 1, zIndex: 0 });
            isTransitioning = false;
            updateStoryChrome();
            if (onComplete) onComplete();
        }
    })
    .to(currentEl, {
        autoAlpha: 0,
        x: currentEndX,
        scale: 0.994,
        duration: 0.64
    }, 0)
    .to(nextEl, {
        autoAlpha: 1,
        x: 0,
        scale: 1,
        duration: 0.72
    }, 0)
    .call(() => {
        animateSlideContent(nextEl, {
            includeConfetti: true,
            confettiAt: 0.42
        });
    }, null, 0.12);
}

function showSlide(index, direction = 1, startTimer = false) {
    currentSlide = index;
    remainingTime = getSlideDuration(index);
    syncProgressBars();
    transitionToElement(document.getElementById(`slide${index}`), direction, () => {
        if (startTimer && !isPaused) runAutoSlides();
    });
}

function showPaywall() {
    isPaused = true;
    transitionToElement(document.getElementById('slidePaywall'), 1);
}

function playStoryIntro() {
    const intro = primeStoryIntroForAnimation();
    updateStoryChrome();

    const timeline = buildStoryIntroTimeline({
        paused: true,
        includeFadeOut: true,
        onComplete: () => {
            intro.style.display = 'none';
            gsap.set(intro, { clearProps: 'all' });
            isPaused = false;
            showSlide(1, 1, true);
        }
    });

    if (timeline) timeline.play(0);
    else {
        intro.style.display = 'none';
        isPaused = false;
        showSlide(1, 1, true);
    }
}

function setCountElementsToFinalState(root) {
    root.querySelectorAll('[data-count-target]').forEach((el) => {
        const target = Number(el.dataset.countTarget || 0);
        const suffix = el.dataset.suffix || '';
        el.textContent = `${formatCount(target)}${suffix}`;
    });
}

function processChatLocal(text) {
    const lines = text.replace(/\r/g, '').split('\n');
    const regexIOS = /\[?(\d{2}[\/\.]\d{2}[\/\.]\d{2,4})[,\s]+(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[APap][Mm])?)\]?\s+(.*?):\s+(.*)/;
    const regexAndroid = /(\d{2}[\/\.]\d{2}[\/\.]\d{2,4})\s+(\d{1,2}:\d{2}(?:\s*[APap][Mm])?)\s+-\s+(.*?):\s+(.*)/;
    const emojiRegex = /\p{Emoji_Presentation}|\p{Extended_Pictographic}/gu; 
    const laughRegex = /\b(kkk+|haha+|hehe+|rsrs+|jaja+|jiji+)\b/i;
    const stopWords = new Set(["para","como","mais","isso","você","aqui","muito","tudo","esse","essa","este","esta","qual","quando","onde","quem","porque","então","agora","ainda","está","nada","dele","dela","com","que","nao","não","sim","pra","pro","dos","das","nos","nas","uma","uns","omitted","sticker","video","image","audio","document","gif","figurinhas","figurinha","link"]);
    const ignoredFragments = [
        "criptografada", "encrypted", "mídia oculta", "media omitted", "apagada", "deleted",
        "código", "security code", "is a contact", "chamada", "call", "mudou", "changed",
        "adicionou", "removeu", "saiu", "criou", "anexado", "omitido", "sticker omitted",
        "video omitted", "image omitted", "audio omitted", "document omitted", "gif omitted"
    ];
    const ignoredExactMessages = new Set([
        "sticker omitted", "video omitted", "image omitted", "audio omitted",
        "document omitted", "gif omitted", "<media omitted>"
    ]);

    let data = { total: 0, senders: {}, te_amo: 0, saudade: 0, risadas: 0, msgsPorDia: {}, wordCount: {}, emojis: {}, primeira: { data: "", autor: "", txt: "", achou: false } };

    for (let line of lines) {
        let match = line.match(regexIOS) || line.match(regexAndroid);
        if (match) {
            const dateStr = match[1]; let author = cleanName(match[3].trim()); const msg = match[4].trim(); const msgL = msg.toLowerCase();
            const isLinkOnly = /^https?:\/\/\S+$/i.test(msg);

            if (!ignoredFragments.some(fragment => msgL.includes(fragment)) && !ignoredExactMessages.has(msgL) && !isLinkOnly && msg.length > 0) {
                data.total++; data.msgsPorDia[dateStr] = (data.msgsPorDia[dateStr] || 0) + 1;
                if (!data.primeira.achou) { data.primeira = { data: dateStr, autor: author, txt: msg, achou: true }; }
                if (!data.senders[author]) data.senders[author] = { total: 0, amo: 0 };
                data.senders[author].total++;

                if (msgL.includes("te amo") || msgL.includes("amo você") || msgL.includes("i love you") || msgL.includes("te quiero")) { data.senders[author].amo++; data.te_amo++; }
                if (msgL.includes("saudade") || msgL.includes("sdds") || msgL.includes("miss you")) { data.saudade++; }
                if (laughRegex.test(msgL) || msg.includes('😂') || msg.includes('🤣')) { data.risadas++; }

                let words = msgL.match(/\b[a-záéíóúâêîôûãõñç]{4,}\b/g);
                if(words) words.forEach(w => {
                    if (!stopWords.has(w) && !laughRegex.test(w)) data.wordCount[w] = (data.wordCount[w] || 0) + 1;
                });

                const emojisMatch = msg.match(emojiRegex);
                if (emojisMatch) emojisMatch.forEach(e => data.emojis[e] = (data.emojis[e] || 0) + 1);
            }
        }
    }

    const senderKeys = Object.keys(data.senders); data.quem_fala = senderKeys.length > 0 ? senderKeys.reduce((a, b) => data.senders[a].total > data.senders[b].total ? a : b) : "Ninguém";
    const emojiKeys = Object.keys(data.emojis); data.top_emoji = emojiKeys.length > 0 ? emojiKeys.reduce((a, b) => data.emojis[a] > data.emojis[b] ? a : b) : "❤️";
    const diasKeys = Object.keys(data.msgsPorDia); data.dia_intenso = diasKeys.length > 0 ? diasKeys.reduce((a, b) => data.msgsPorDia[a] > data.msgsPorDia[b] ? a : b) : "";
    data.dia_intenso_qtd = data.dia_intenso ? data.msgsPorDia[data.dia_intenso] : 0;
    data.top_words = Object.entries(data.wordCount).sort((a, b) => b[1] - a[1]).slice(0, 5).map(e => e[0]);

    data.dias_ativos = diasKeys.length;

    const datasOrdenadas = diasKeys
        .map((raw) => ({ raw, parsed: parseChatDateValue(raw) }))
        .filter((item) => item.parsed)
        .sort((a, b) => a.parsed - b.parsed);

    data.data_inicio = datasOrdenadas[0]?.raw || data.primeira.data || "";
    data.data_fim = datasOrdenadas[datasOrdenadas.length - 1]?.raw || data.primeira.data || "";
    data.dias_conversa_total = datasOrdenadas.length > 1
        ? Math.max(1, Math.floor((datasOrdenadas[datasOrdenadas.length - 1].parsed - datasOrdenadas[0].parsed) / 86400000) + 1)
        : (datasOrdenadas.length === 1 ? 1 : 0);

    return data;
}

function cleanName(name) { return name ? name.replace(/([\uE000-\uF8FF]|\uD83C[\uDF00-\uDFFF]|\uD83D[\uDC00-\uDDFF]|\uD83E[\uDD00-\uDDFF])/g, '').trim() : "..."; }

document.getElementById('uploadForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const chatFile = document.getElementById('chatFile').files[0];
    const reader = new FileReader();
    
    document.getElementById('uploadArea').style.display = 'none';
    const overlay = document.getElementById('loadingOverlay');
    overlay.style.display = 'flex';
    
    const messages = ["Lendo histórico...", "Analisando mensagens...", "Organizando a história...", "Preparando o resumo do amor..."];
    let msgIndex = 0;
    const textEl = document.getElementById('loadingText');
    const barEl = document.getElementById('loadingBarFill');
    textEl.innerText = messages[0];
    
    const msgInterval = setInterval(() => {
        msgIndex++;
        if(msgIndex < messages.length) {
            textEl.innerText = messages[msgIndex];
            barEl.style.width = `${(msgIndex / (messages.length - 1)) * 100}%`;
        }
    }, 850);

    reader.onload = function(event) {
        try {
            statsData = processChatLocal(event.target.result);
            setTimeout(() => {
                clearInterval(msgInterval);
                overlay.style.display = 'none';
                if (isTestMode) {
                    localStorage.setItem('loveWrappedData', JSON.stringify(statsData));
                    document.getElementById('uploadContainer').style.display = 'none';
                    document.getElementById('premiumContainer').style.display = 'flex';
                } else {
                    startWrapped();
                }
            }, 3600);
        } catch (err) {
            clearInterval(msgInterval);
            console.error(err); alert("Erro ao processar: Verifique se é um arquivo do WhatsApp.");
            document.getElementById('uploadArea').style.display = 'block';
            overlay.style.display = 'none';
        }
    };
    reader.onerror = function() { alert("Erro ao ler o arquivo."); };
    reader.readAsText(chatFile);
});

function iniciarExperienciaPremium() {
    const photoInput = document.getElementById('photoFiles');
    imageUrls = Array.from(photoInput.files).slice(0, 10).map(f => URL.createObjectURL(f));
    
    stopPaymentStatusPolling();
    clearPixPaymentState();
    document.getElementById('premiumContainer').style.display = 'none';
    isPremium = true;
    document.body.classList.add('pago');
    startWrapped();
}

function startWrapped() {
    document.getElementById('uploadContainer').style.display = 'none';
    document.getElementById('storyOverlay').style.display = 'block';

    buildProgressBars();
    
    if (imageUrls.length > 0) {
        const slidesWithBg = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12];
        slidesWithBg.forEach((id, i) => { const el = document.getElementById(`bg${id}`); if (el) el.style.backgroundImage = `url('${imageUrls[i % imageUrls.length]}')`; });
    }

    populateStoryContent();

    document.querySelectorAll('.slide').forEach(slide => {
        slide.classList.remove('active');
        gsap.set(slide, { autoAlpha: 0, x: 0 });
    });

    document.getElementById('slidePaywall').classList.remove('active');
    currentSlide = 1;
    remainingTime = getSlideDuration(1);
    clearTimeout(slideInterval);
    isPaused = true;
    syncProgressBars();
    updateStoryChrome();
    playStoryIntro();
}

document.getElementById('storyOverlay').addEventListener('click', (e) => {
    if(e.target.closest('#storyIntro') || e.target.closest('.btn-control') || e.target.closest('.nav-arrow') || e.target.closest('.btn-premium') || e.target.closest('.btn-share') || e.target.closest('video')) return;
    togglePause();
});

function syncProgressBars() {
    const totalBars = isPremium ? totalSlides : 4;
    for (let i = 1; i <= totalBars; i++) {
        const fill = document.getElementById(`fill-${i}`);
        if (!fill) continue;
        fill.style.transition = "none";
        fill.style.width = i < currentSlide ? "100%" : "0%";
    }
}

function prevSlide(e) {
    if(e) e.stopPropagation();
    if (isTransitioning) return;
    clearTimeout(slideInterval);

    if (document.getElementById('slidePaywall').classList.contains('active')) {
        isPaused = false;
        showSlide(3, -1, true);
        return;
    }

    if (currentSlide > 1) {
        showSlide(currentSlide - 1, -1, !isPaused);
    }
}

function nextSlide(e) {
    if(e) e.stopPropagation();
    if (isTransitioning) return;
    clearTimeout(slideInterval);

    if (!isPremium && currentSlide === 3) {
        if (isTestMode) {
            isPremium = true;
            document.body.classList.add('pago');
            buildProgressBars();
            syncProgressBars();
            showSlide(4, 1, !isPaused);
            return;
        }
        showPaywall();
        return;
    }

    if (currentSlide < totalSlides) {
        const fillCurr = document.getElementById(`fill-${currentSlide}`);
        if (fillCurr) {
            fillCurr.style.transition = "none";
            fillCurr.style.width = "100%";
        }
        showSlide(currentSlide + 1, 1, !isPaused);
    }
}

function runAutoSlides() {
    clearTimeout(slideInterval);
    if (isPaused || isTransitioning || currentSlide >= totalSlides || document.getElementById('slidePaywall').classList.contains('active')) return;

    const fill = document.getElementById(`fill-${currentSlide}`);
    if (fill) {
        requestAnimationFrame(() => {
            fill.style.transition = `width ${remainingTime}ms linear`;
            fill.style.width = "100%";
        });
    }

    startTime = Date.now();
    slideInterval = setTimeout(() => {
        if (!isPaused) nextSlide();
    }, remainingTime);
}

function togglePause() {
    const icon = document.getElementById('pauseIcon');
    if (document.getElementById('storyIntro').style.display === 'flex') return;

    if (!isPaused) {
        isPaused = true;
        clearTimeout(slideInterval);
        remainingTime = Math.max(0, remainingTime - (Date.now() - startTime));
        icon.style.opacity = "1";
        const fill = document.getElementById(`fill-${currentSlide}`);
        if (fill) fill.style.transition = "none";
    } else {
        isPaused = false;
        icon.style.opacity = "0";
        runAutoSlides();
    }
}

document.getElementById('btn-exit').addEventListener('click', () => { location.reload(); });

function abrirModal(id) { document.getElementById(id).style.display = 'flex'; }
function fecharModal(id) { document.getElementById(id).style.display = 'none'; }

document.getElementById('btn-download').addEventListener('click', baixarImagem);

async function renderActiveSlideCanvas() {
    const slide = document.querySelector('.slide.active');
    const controls = document.getElementById('storyControls');
    const progress = document.getElementById('progressBar');
    const actions = document.getElementById('premiumActions');
    const originalStyle = slide.style.cssText;

    controls.style.display = 'none';
    if (progress) progress.style.display = 'none';
    if (actions) actions.style.display = 'none';
    document.getElementById('navLeft').style.display = 'none';
    document.getElementById('navRight').style.display = 'none';

    slide.style.cssText += 'width: 360px !important; height: 640px !important; position: absolute !important; top: 0 !important; left: 0 !important;';
    slide.classList.add('is-exporting');
    window.scrollTo(0, 0);

    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));

    return html2canvas(slide, { useCORS: true, backgroundColor: "#0A0A0F", scale: 2.5 }).then(canvas => {
        slide.style.cssText = originalStyle;
        slide.classList.remove('is-exporting');
        updateStoryChrome();
        if (currentSlide === 12 && actions) actions.style.display = 'block';
        return canvas;
    }).catch(err => {
        slide.style.cssText = originalStyle;
        slide.classList.remove('is-exporting');
        updateStoryChrome();
        if (currentSlide === 12 && actions) actions.style.display = 'block';
        throw err;
    });
}

async function baixarImagem(e) {
    if(e) e.stopPropagation(); 
    const originalBtnText = document.getElementById('btn-download').innerText;
    document.getElementById('btn-download').innerText = "⏳...";

    try {
        const canvas = await renderActiveSlideCanvas();
        const link = document.createElement('a');
        link.download = `Love-Wrapped.png`;
        link.href = canvas.toDataURL('image/png');
        link.click();
    } catch (err) {
        console.error(err);
        alert('Não foi possível baixar a imagem agora.');
    } finally {
        document.getElementById('btn-download').innerText = originalBtnText;
    }
}

async function pagarEVerFinalPix() {
    if (isTestMode) {
        isPremium = true;
        document.body.classList.add('pago');
        buildProgressBars();
        syncProgressBars();
        document.getElementById('slidePaywall').classList.remove('active');
        showSlide(4, 1, true);
        return;
    }

    localStorage.setItem('loveWrappedData', JSON.stringify(statsData));

    const pendingPayment = latestPixPayment || getStoredPixPayment();
    if (pendingPayment?.order_id || pendingPayment?.order_code) {
        renderPixPayment(pendingPayment, false);
        startPaymentStatusPolling(pendingPayment.order_id || pendingPayment.order_code, document.getElementById('btn-paywall'));
        return;
    }

    showPixFormStep();
    applyPixCustomerDraft();
    openPixModal();
}

document.getElementById('btnShareWA').addEventListener('click', () => {
    const msg = encodeURIComponent("O Love Wrapped mostra as estatísticas e os segredos ocultos do seu chat no WhatsApp! ❤️ Faça o teste gratuito com o seu amor: http://192.168.15.20:5500"); 
    window.open(`https://wa.me/?text=${msg}`, '_blank');
});

document.getElementById('btnCopyLink').addEventListener('click', () => { 
    navigator.clipboard.writeText("http://192.168.15.20:5500"); 
    alert("Link copiado! Envie para que mais casais testem."); 
});

function changeLanguage() {
    currentLang = document.getElementById('languageSelect').value; 
    const t = i18n[currentLang];
    
    document.getElementById('t-subtitle').innerText = t.subtitle; 
    document.getElementById('t-label1').innerText = t.label1; 
    document.getElementById('t-click1').innerText = t.click1; 
    document.getElementById('t-trust-title').innerText = t.trustTitle; 
    document.getElementById('t-trust-desc').innerText = t.trustDesc;
    
    if(document.getElementById('btnProcess')) document.getElementById('btnProcess').innerText = t.btnProcess;
    if(document.getElementById('t-tut-android-title')) document.getElementById('t-tut-android-title').innerText = t.tutAndroidTitle;
    if(document.getElementById('t-tut-android-desc')) document.getElementById('t-tut-android-desc').innerHTML = t.tutAndroidDesc;
    if(document.getElementById('t-tut-ios-title')) document.getElementById('t-tut-ios-title').innerText = t.tutIosTitle;
    if(document.getElementById('t-tut-ios-desc')) document.getElementById('t-tut-ios-desc').innerHTML = t.tutIosDesc;
    renderIphoneTutorialStory();
    
    if(document.getElementById('t-terms')) document.getElementById('t-terms').innerText = t.termsLink;
    if(document.getElementById('t-privacy')) document.getElementById('t-privacy').innerText = t.privacyLink;
    if(document.getElementById('t-terms-title')) document.getElementById('t-terms-title').innerText = t.termsTitle;
    if(document.getElementById('t-terms-content')) document.getElementById('t-terms-content').innerHTML = t.termsContent;
    if(document.getElementById('t-privacy-title')) document.getElementById('t-privacy-title').innerText = t.privacyTitle;
    if(document.getElementById('t-privacy-content')) document.getElementById('t-privacy-content').innerHTML = t.privacyContent;

    if(document.getElementById('t-label2')) document.getElementById('t-label2').innerText = t.label2;
    if(document.getElementById('t-click2')) document.getElementById('t-click2').innerText = t.click2;
    if(document.getElementById('storyIntroText')) document.getElementById('storyIntroText').innerText = t.introText;
    if(document.getElementById('btn-download')) document.getElementById('btn-download').innerText = t.btnDownload;
    if(document.getElementById('btn-exit')) document.getElementById('btn-exit').innerText = t.btnExit;
    if(document.getElementById('pixModalTitle')) document.getElementById('pixModalTitle').innerText = paymentText('pixModalTitle');
    if(document.getElementById('pixModalDescription')) document.getElementById('pixModalDescription').innerText = paymentText('pixModalDescription');
    if(document.getElementById('pixNameLabel')) document.getElementById('pixNameLabel').innerText = paymentText('pixNameLabel');
    if(document.getElementById('pixEmailLabel')) document.getElementById('pixEmailLabel').innerText = paymentText('pixEmailLabel');
    if(document.getElementById('pixPhoneLabel')) document.getElementById('pixPhoneLabel').innerText = paymentText('pixPhoneLabel');
    if(document.getElementById('pixDocumentLabel')) document.getElementById('pixDocumentLabel').innerText = paymentText('pixDocumentLabel');
    if(document.getElementById('pixAccessCodeLabel')) document.getElementById('pixAccessCodeLabel').innerText = paymentText('pixAccessCodeLabel');
    if(document.getElementById('pixCustomerName')) document.getElementById('pixCustomerName').placeholder = paymentText('pixNamePlaceholder');
    if(document.getElementById('pixCustomerEmail')) document.getElementById('pixCustomerEmail').placeholder = paymentText('pixEmailPlaceholder');
    if(document.getElementById('pixCustomerPhone')) document.getElementById('pixCustomerPhone').placeholder = paymentText('pixPhonePlaceholder');
    if(document.getElementById('pixCustomerDocument')) document.getElementById('pixCustomerDocument').placeholder = paymentText('pixDocumentPlaceholder');
    if(document.getElementById('pixAccessCode')) document.getElementById('pixAccessCode').placeholder = paymentText('pixAccessCodePlaceholder');
    if(document.getElementById('pixResolverHint')) document.getElementById('pixResolverHint').innerText = paymentText('pixResolverHint');
    if(document.getElementById('btnCreatePix')) document.getElementById('btnCreatePix').innerText = paymentText('pixGenerate');
    if(document.getElementById('pixReadyTitle')) document.getElementById('pixReadyTitle').innerText = paymentText('pixReadyTitle');
    if(document.getElementById('pixStatusText')) document.getElementById('pixStatusText').innerText = paymentText('pixReadyText');
    if(document.getElementById('pixCopyLabel')) document.getElementById('pixCopyLabel').innerText = paymentText('pixCopyLabel');
    if(document.getElementById('pixAmountLabel')) document.getElementById('pixAmountLabel').innerText = paymentText('pixAmountLabel');
    if(document.getElementById('pixExpiresLabel')) document.getElementById('pixExpiresLabel').innerText = paymentText('pixExpiresLabel');
    if(document.getElementById('btnCopyPixCode')) document.getElementById('btnCopyPixCode').innerText = paymentText('pixCopyButton');
    if(document.getElementById('btnCheckPixStatus')) document.getElementById('btnCheckPixStatus').innerText = paymentText('pixCheckButton');
    if(document.getElementById('pixHelpText')) document.getElementById('pixHelpText').innerText = paymentText('pixHelpText');
    if(document.getElementById('pixQrFallback')) document.getElementById('pixQrFallback').innerText = paymentText('pixFallback');
    if(document.getElementById('pixStatusPill') && !latestPixPayment) document.getElementById('pixStatusPill').innerText = paymentText('pixPending');
    applyTestModeUI();
    updatePaywallButtonState(false);

    if (latestPixPayment) {
        renderPixPayment(latestPixPayment, false);
    }

    if (statsData) {
        populateStoryContent();
    }
}

document.getElementById('chatFile').addEventListener('change', function() { if (this.files.length > 0) document.getElementById('t-click1').parentElement.innerHTML = `<span class="icon">✅</span><span class="file-selected">${this.files[0].name}</span>`; });
if(document.getElementById('photoFiles')) document.getElementById('photoFiles').addEventListener('change', function() { if (this.files.length > 0) document.getElementById('t-click2').parentElement.innerHTML = `<span class="icon">✅</span><span class="file-selected">${this.files.length} foto(s)</span>`; });

['pixCustomerName', 'pixCustomerEmail', 'pixCustomerPhone', 'pixCustomerDocument', 'pixAccessCode'].forEach((id) => {
    const field = document.getElementById(id);
    if (field) field.addEventListener('input', savePixCustomerDraft);
});

const pixPhoneInput = document.getElementById('pixCustomerPhone');
if (pixPhoneInput) {
    pixPhoneInput.addEventListener('input', () => {
        const normalized = normalizePixPhone(pixPhoneInput.value).slice(0, 11);
        pixPhoneInput.value = normalized;
        savePixCustomerDraft();
    });
}

const pixDocumentInput = document.getElementById('pixCustomerDocument');
if (pixDocumentInput) {
    pixDocumentInput.addEventListener('input', () => {
        const normalized = normalizePixDocument(pixDocumentInput.value).slice(0, 11);
        pixDocumentInput.value = normalized;
        savePixCustomerDraft();
    });
}

const pixAccessCodeInput = document.getElementById('pixAccessCode');
if (pixAccessCodeInput) {
    pixAccessCodeInput.addEventListener('input', () => {
        pixAccessCodeInput.value = normalizePixAccessCode(pixAccessCodeInput.value).slice(0, 40);
        savePixCustomerDraft();
    });
}

function launchConfetti() {
    const duration = 3000; const animationEnd = Date.now() + duration;
    const interval = setInterval(function() {
        if (Date.now() > animationEnd) return clearInterval(interval);
        confetti({ particleCount: 50, startVelocity: 30, spread: 360, origin: { x: Math.random(), y: Math.random() - 0.2 }, colors: ['#FF6B9D', '#FFFFFF'], zIndex: 1001 });
    }, 250);
}
