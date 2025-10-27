import { loadConfig } from './config.js';
import { AppointmentChecker } from './checker.js';
import { Notifier } from './notifier.js';

async function main() {
  const config = loadConfig();
  const checker = new AppointmentChecker(config);
  const notifier = new Notifier(config);

  console.log('🚀 Iniciando monitor de citas para Licencia de Conducir - Providencia\n');
  console.log('Configuración:');
  console.log(`  Sucursal: ${config.sucursal}`);
  console.log(`  Centro: ${config.centroAtencion}`);
  console.log(`  Servicio: ${config.servicio}`);
  console.log(`  Intervalo: cada ${config.checkIntervalMinutes} minutos`);
  console.log(`  Días a verificar: ${config.daysToCheck} días desde hoy`);
  console.log(`  Modo headless: ${config.headless ? 'Sí' : 'No (visible)'}`);
  console.log(`  Notificaciones: ${config.notificationType}`);
  console.log(`  URL: ${config.baseUrl}\n`);
  console.log('Presiona Ctrl+C para detener\n');

  // Realizar primera verificación inmediatamente
  const firstCheck = await checker.check();
  await notifier.notify(firstCheck);

  // Configurar verificaciones periódicas
  const intervalMs = config.checkIntervalMinutes * 60 * 1000;
  
  setInterval(async () => {
    const result = await checker.check();
    
    // Notificar en cada verificación con el reporte completo
    await notifier.notify(result);
  }, intervalMs);

  console.log(`\n⏰ Próxima verificación en ${config.checkIntervalMinutes} minuto(s)...\n`);
}

// Manejo de errores global
process.on('unhandledRejection', (error) => {
  console.error('Error no manejado:', error);
});

process.on('SIGINT', async () => {
  console.log('\n\n👋 Deteniendo monitor...');
  const config = loadConfig();
  const checker = new AppointmentChecker(config);
  await checker.cleanup();
  console.log('¡Hasta luego!');
  process.exit(0);
});

// Iniciar aplicación
main().catch((error) => {
  console.error('Error fatal:', error);
  process.exit(1);
});

