export interface Config {
  checkIntervalMinutes: number;
  sucursal: string;
  centroAtencion: string;
  servicio: string;
  baseUrl: string;
  daysToCheck: number;
  headless: boolean;
  notificationType: 'console' | 'discord' | 'telegram';
  discordWebhookUrl?: string;
  telegramBotToken?: string;
  telegramChatId?: string;
}

export interface AppointmentSlot {
  date: string;
  dateObj: Date;
  available: boolean;
  reason?: string;
}

export interface CheckResult {
  timestamp: Date;
  totalDaysChecked: number;
  availableDays: number;
  slots: AppointmentSlot[];
  error?: string;
}

