import axios from 'axios';
import { Config, CheckResult } from './types.js';

export class Notifier {
  constructor(private config: Config) {}

  async notify(result: CheckResult): Promise<void> {
    const message = this.formatMessage(result);

    switch (this.config.notificationType) {
      case 'discord':
        await this.notifyDiscord(message);
        break;
      case 'telegram':
        await this.notifyTelegram(message);
        break;
      case 'console':
      default:
        this.notifyConsole(message);
        break;
    }
  }

  private formatMessage(result: CheckResult): string {
    const timestamp = result.timestamp.toLocaleString('es-CL');
    
    // Generar reporte completo día por día
    const dailyReport = result.slots
      .map(slot => {
        const icon = slot.available ? '✅' : '❌';
        const dayName = this.getDayName(slot.dateObj);
        return `${icon} ${dayName} ${slot.date}`;
      })
      .join('\n');
    
    if (result.availableDays > 0) {
      return `🎉 FECHAS DISPONIBLES: ${result.availableDays}/${result.totalDaysChecked}\n\n` +
        `📍 ${this.config.sucursal}\n` +
        `🏢 ${this.config.centroAtencion}\n` +
        `📋 ${this.config.servicio}\n\n` +
        `📅 Reporte completo:\n${dailyReport}\n\n` +
        `🔗 Agenda: ${this.config.baseUrl}\n` +
        `⏰ ${timestamp}`;
    } else {
      return `❌ Sin fechas disponibles (${result.totalDaysChecked} días verificados)\n\n` +
        `📍 ${this.config.sucursal}\n` +
        `🏢 ${this.config.centroAtencion}\n\n` +
        `📅 Reporte completo:\n${dailyReport}\n\n` +
        `⏰ ${timestamp}`;
    }
  }

  private getDayName(date: Date): string {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return days[date.getDay()];
  }

  private notifyConsole(message: string): void {
    console.log('\n' + '='.repeat(60));
    console.log(message);
    console.log('='.repeat(60) + '\n');
  }

  private async notifyDiscord(message: string): Promise<void> {
    if (!this.config.discordWebhookUrl) {
      console.error('Discord webhook URL no configurada');
      return;
    }

    try {
      await axios.post(this.config.discordWebhookUrl, {
        content: message,
      });
      console.log('✓ Notificación enviada a Discord');
    } catch (error) {
      console.error('Error enviando notificación a Discord:', error);
    }
  }

  private async notifyTelegram(message: string): Promise<void> {
    if (!this.config.telegramBotToken || !this.config.telegramChatId) {
      console.error('Telegram bot token o chat ID no configurados');
      return;
    }

    try {
      const url = `https://api.telegram.org/bot${this.config.telegramBotToken}/sendMessage`;
      await axios.post(url, {
        chat_id: this.config.telegramChatId,
        text: message,
        parse_mode: 'HTML',
      });
      console.log('✓ Notificación enviada a Telegram');
    } catch (error) {
      console.error('Error enviando notificación a Telegram:', error);
    }
  }
}

