import puppeteer, { Browser, Page } from 'puppeteer';
import { Config, CheckResult, AppointmentSlot } from './types.js';

export class AppointmentChecker {
  private browser: Browser | null = null;
  private lastAvailableCount = 0;

  constructor(private config: Config) {}

  async check(): Promise<CheckResult> {
    const timestamp = new Date();
    const slots: AppointmentSlot[] = [];
    
    try {
      console.log(`\n[${timestamp.toLocaleTimeString('es-CL')}] Verificando disponibilidad...`);
      
      // Inicializar browser si no existe
      if (!this.browser) {
        this.browser = await puppeteer.launch({
          headless: this.config.headless,
          args: ['--no-sandbox', '--disable-setuid-sandbox', '--ignore-certificate-errors'],
        });
      }

      const page = await this.browser.newPage();
      
      // Configurar viewport y user agent
      await page.setViewport({ width: 1280, height: 800 });
      await page.setUserAgent('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36');
      
      console.log('  → Navegando a la página...');
      await page.goto(this.config.baseUrl, { waitUntil: 'networkidle2', timeout: 60000 });
      
      // Esperar a que cargue el formulario
      await page.waitForSelector('select, .select2, #sucursal, [name*="sucursal"]', { timeout: 10000 });
      
      console.log('  → Seleccionando Sucursal...');
      await this.selectDropdown(page, this.config.sucursal, ['#sucursal', '[name*="sucursal"]', 'select']);
      await this.wait(1000);
      
      console.log('  → Seleccionando Centro de Atención...');
      await this.selectDropdown(page, this.config.centroAtencion, ['#centro', '[name*="centro"]', 'select']);
      await this.wait(1000);
      
      console.log('  → Seleccionando Servicio...');
      await this.selectDropdown(page, this.config.servicio, ['#servicio', '[name*="servicio"]', 'select']);
      await this.wait(1000);
      
      console.log('  → Haciendo click en Siguiente...');
      await this.clickNext(page);
      await this.wait(2000);
      
      console.log('  → Analizando fechas disponibles...');
      const availableSlots = await this.checkDatepicker(page);
      slots.push(...availableSlots);
      
      await page.close();

      // Generar reporte por día
      this.printDailyReport(slots);

      const availableDays = slots.filter(s => s.available).length;
      
      const result: CheckResult = {
        timestamp,
        totalDaysChecked: slots.length,
        availableDays,
        slots,
      };

      console.log(`\n✓ Verificación completada: ${availableDays}/${slots.length} días disponibles`);

      return result;
    } catch (error) {
      console.error('❌ Error al verificar disponibilidad:', error);
      return {
        timestamp,
        totalDaysChecked: 0,
        availableDays: 0,
        slots: [],
        error: error instanceof Error ? error.message : 'Error desconocido',
      };
    }
  }

  private async selectDropdown(page: Page, value: string, selectors: string[]): Promise<void> {
    for (const selector of selectors) {
      try {
        const element = await page.$(selector);
        if (element) {
          // Intentar seleccionar por texto visible
          await page.evaluate((sel: string, val: string) => {
            const select = document.querySelector(sel) as HTMLSelectElement | null;
            if (select) {
              const options = Array.from(select.options);
              const option = options.find((opt: HTMLOptionElement) => 
                opt.text.toLowerCase().includes(val.toLowerCase()) ||
                opt.value.toLowerCase().includes(val.toLowerCase())
              );
              if (option) {
                select.value = option.value;
                select.dispatchEvent(new Event('change', { bubbles: true }));
              }
            }
          }, selector, value);
          return;
        }
      } catch (e) {
        continue;
      }
    }
  }

  private async clickNext(page: Page): Promise<void> {
    const buttonSelectors = [
      'button:has-text("Siguiente")',
      'button:has-text("siguiente")',
      'input[type="submit"]',
      'button[type="submit"]',
      '.btn-next',
      '#siguiente',
      '.siguiente'
    ];

    for (const selector of buttonSelectors) {
      try {
        const button = await page.$(selector);
        if (button) {
          await button.click();
          return;
        }
      } catch (e) {
        continue;
      }
    }

    // Fallback: buscar por texto
    await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button, input[type="submit"]'));
      const nextButton = buttons.find((btn: Element) => 
        btn.textContent?.toLowerCase().includes('siguiente') ||
        (btn as HTMLInputElement).value?.toLowerCase().includes('siguiente')
      ) as HTMLElement | undefined;
      if (nextButton) {
        nextButton.click();
      }
    });
  }

  private async checkDatepicker(page: Page): Promise<AppointmentSlot[]> {
    const slots: AppointmentSlot[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Esperar a que aparezca el datepicker
    await this.wait(2000);

    for (let i = 0; i < this.config.daysToCheck; i++) {
      const targetDate = new Date(today);
      targetDate.setDate(today.getDate() + i);
      
      const dateStr = this.formatDate(targetDate);
      const isAvailable = await this.isDateAvailable(page, targetDate);
      
      slots.push({
        date: dateStr,
        dateObj: targetDate,
        available: isAvailable,
        reason: isAvailable ? 'Disponible' : 'No disponible',
      });
    }

    return slots;
  }

  private async isDateAvailable(page: Page, date: Date): Promise<boolean> {
    try {
      // jQuery UI Datepicker classes:
      // .ui-state-disabled = fecha deshabilitada
      // .ui-state-default = fecha normal/clickeable
      // .ui-datepicker-unselectable = no seleccionable
      
      const day = date.getDate();
      const month = date.getMonth() + 1; // JS months are 0-indexed
      const year = date.getFullYear();

      const isClickable = await page.evaluate((d: number, m: number, y: number) => {
        // Buscar la celda del datepicker para esta fecha
        const cells = Array.from(document.querySelectorAll('.ui-datepicker-calendar td'));
        
        for (const cell of cells) {
          const link = cell.querySelector('a');
          if (link && link.textContent?.trim() === d.toString()) {
            // Verificar si no tiene clase de disabled
            const hasDisabled = cell.classList.contains('ui-datepicker-unselectable') ||
                              cell.classList.contains('ui-state-disabled') ||
                              link.classList.contains('ui-state-disabled');
            
            return !hasDisabled;
          }
        }
        
        return false;
      }, day, month, year);

      return isClickable;
    } catch (error) {
      return false;
    }
  }

  private formatDate(date: Date): string {
    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();
    return `${day}/${month}/${year}`;
  }

  private printDailyReport(slots: AppointmentSlot[]): void {
    console.log('\n📅 Reporte diario:');
    console.log('─'.repeat(50));
    
    slots.forEach(slot => {
      const icon = slot.available ? '✅' : '❌';
      const dayName = this.getDayName(slot.dateObj);
      console.log(`${icon} ${dayName} ${slot.date} - ${slot.reason}`);
    });
    
    console.log('─'.repeat(50));
  }

  private getDayName(date: Date): string {
    const days = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return days[date.getDay()];
  }

  private wait(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  shouldNotify(result: CheckResult): boolean {
    // Notificar cuando hay fechas disponibles y cambió el número
    const currentAvailable = result.availableDays;
    
    if (currentAvailable > 0 && currentAvailable !== this.lastAvailableCount) {
      this.lastAvailableCount = currentAvailable;
      return true;
    }
    
    if (currentAvailable === 0 && this.lastAvailableCount > 0) {
      this.lastAvailableCount = 0;
    }
    
    return false;
  }

  async cleanup(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
    }
  }
}

