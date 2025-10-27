import dotenv from 'dotenv';
import { Config } from './types.js';

dotenv.config();

export function loadConfig(): Config {
  const notificationType = (process.env.NOTIFICATION_TYPE || 'console') as Config['notificationType'];
  
  return {
    checkIntervalMinutes: parseInt(process.env.CHECK_INTERVAL_MINUTES || '2', 10),
    sucursal: process.env.SUCURSAL || 'Municipalidad de Providencia',
    centroAtencion: process.env.CENTRO_ATENCION || 'Licencia de Conducir',
    servicio: process.env.SERVICIO || 'Primera Licencia, Documento Licencia Diplomático',
    baseUrl: process.env.BASE_URL || 'https://agendatuhora.providencia.cl/',
    daysToCheck: parseInt(process.env.DAYS_TO_CHECK || '30', 10),
    headless: process.env.HEADLESS !== 'false',
    notificationType,
    discordWebhookUrl: process.env.DISCORD_WEBHOOK_URL,
    telegramBotToken: process.env.TELEGRAM_BOT_TOKEN,
    telegramChatId: process.env.TELEGRAM_CHAT_ID,
  };
}

