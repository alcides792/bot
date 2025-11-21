import TelegramBot from "node-telegram-bot-api";
import fs from "fs";

// --- CONFIGURAÇÕES CRUCIAIS DE SEGURANÇA ---
// O Bot Token será lido da sua Environment Variable na Vercel (TELEGRAM_TOKEN)
const BOT_TOKEN = process.env.TELEGRAM_TOKEN;

// ID do seu chat pessoal para receber notificações (Lido da Vercel: ADMIN_CHAT_ID)
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID;

// Chave PIX (Deixada em branco/placeholder por sua solicitação)
const CHAVE_PIX = "!!! A CHAVE PIX SERÁ INSERIDA AQUI !!!";

// --- INICIALIZAÇÃO DO BOT (WebHook para Vercel) ---
// O Polling é desativado para funcionar como Serverless Function (Webhook)
const bot = new TelegramBot(BOT_TOKEN, { polling: false });

// ⭐ MENU DE BOTÕES
const menu = {
  reply_markup: {
    keyboard: [
      [{ text: "📦 Pacote A" }],
      [{ text: "💎 Pacote B" }],
      [{ text: "👄 Falar com a Modelo" }],
    ],
    resize_keyboard: true,
    one_time_keyboard: false,
  },
};

// --- FUNÇÃO DE NOTIFICAÇÃO DO ADMIN ---
// Envia uma mensagem para o seu ID de chat privado (o 7116425175)
const sendAdminNotification = (message) => {
  // O + "" é para garantir que o número seja tratado como string para o chat_id
  if (ADMIN_CHAT_ID) { 
    bot.sendMessage(
      ADMIN_CHAT_ID,
      `🔔 *NOVO LEAD!* 🔔\n${message}`,
      { parse_mode: 'Markdown' }
    ).catch(err => console.error("Falha ao enviar notificação de admin:", err));
  }
};


// 1. LÓGICA DO COMANDO /start (Acionado pelo primeiro clique)
bot.onText(/\/start/i, (msg) => {
  const chatId = msg.chat.id;

  // Envia a notificação para você (Admin) que alguém iniciou o chat
  sendAdminNotification(
    "Nova Conversa Iniciada!\n" +
    `Usuário: @${msg.from.username || msg.from.first_name} (ID: ${chatId})`
  );

  // MENSAGEM INICIAL DO BOT
  bot.sendMessage(
    chatId,
    "Oi amor 😘\nVi que você veio pelo site…\nEscolhe abaixo o pacote que mais combina com você 💗",
    menu
  );

  // ÁUDIO AUTOMÁTICO
  try {
    bot.sendVoice(chatId, fs.createReadStream("./audio/boas-vindas.ogg"));
  } catch (error) {
    console.error("Erro ao enviar boas-vindas.ogg:", error.message);
  }
});

// 2. RESPOSTAS DO MENU
bot.on("text", (msg) => {
  const chatId = msg.chat.id;
  const texto = msg.text.toLowerCase();

  // Pacote A
  if (texto.includes("pacote a")) {
    bot.sendMessage(
      chatId,
      `🔥 O Pacote A é o mais pedido! Para finalizar, use a chave PIX abaixo e me envie o comprovante de pagamento AQUI mesmo, amor 😘\n\n💰 **CHAVE PIX:** ${CHAVE_PIX}\n\nAssim que você me enviar o comprovante, libero seu acesso na hora! 💗`,
      menu
    );

    try {
      bot.sendVoice(chatId, fs.createReadStream("./audio/pacote-a.ogg"));
    } catch (error) {
      console.error("Erro ao enviar pacote-a.ogg:", error.message);
    }
  }

  // Pacote B
  if (texto.includes("pacote b")) {
    bot.sendMessage(
      chatId,
      `💎 O Pacote B é o VIP! Para liberar o acesso completo, use a chave PIX abaixo e me envie o comprovante de pagamento AQUI, neste chat, amor 😍\n\n💰 **CHAVE PIX:** ${CHAVE_PIX}\n\nEstou esperando para liberar seu conteúdo! 🔥`,
      menu
    );

    try {
      bot.sendVoice(chatId, fs.createReadStream("./audio/pacote-b.ogg"));
    } catch (error) {
      console.error("Erro ao enviar pacote-b.ogg:", error.message);
    }
  }

  // Falar com a modelo (Assumindo o chat)
  if (texto.includes("falar com a modelo")) {
    bot.sendMessage(
      chatId,
      "👄 Estou aqui amor… pode falar comigo. Já recebi a notificação e vou te responder pessoalmente em instantes! 😉",
      menu
    );

    // Notificação de Takeover para o Admin
    sendAdminNotification(
        "🚨 **ALERTA DE ASSUMIR CHAT!** 🚨\n" +
        `O lead @${msg.from.username || msg.from.first_name} (ID: ${chatId}) solicitou contato direto. Por favor, responda manualmente!`
    );
  }

  // Se for qualquer outra mensagem (Provavelmente o comprovante ou dúvida)
  if (!["pacote a", "pacote b", "falar com a modelo"].includes(texto)) {
    // Encaminha a mensagem do cliente para você (Admin)
    sendAdminNotification(
      `💬 **Mensagem de @${msg.from.username || msg.from.first_name} (ID: ${chatId}):**\n\n_${msg.text}_`
    );

    // Resposta genérica para o lead enquanto você assume
    bot.sendMessage(
        chatId,
        "Recebi sua mensagem! Já estou verificando. Um momento, amor. 😊"
    );
  }
});


// 3. EXPORTAÇÃO PARA A VERCEL (Webhook)
// Esta é a função necessária para que a Vercel execute o código.
export default async (req, res) => {
  try {
    if (req.method === 'POST') {
      await bot.processUpdate(req.body);
    }
    res.status(200).send('OK');
  } catch (error) {
    console.error('Erro no Webhook:', error.message);
    res.status(500).send('Erro interno do servidor');
  }
};