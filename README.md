# 🚗 Providencia Licencia Check

Monitor automático de disponibilidad de citas para Licencia de Conducir en la Municipalidad de Providencia.

Esta aplicación verifica periódicamente la disponibilidad de citas en el sistema de agendamiento de Providencia y te notifica cuando se abren nuevas fechas.

## 🎯 Características

- ✅ Monitoreo automático cada 2 minutos (configurable)
- 📅 Verifica disponibilidad de 30 días hacia adelante (configurable)
- 🤖 Automatización completa usando Puppeteer (navegador headless)
- 📊 Reporte detallado día por día con estado de disponibilidad
- 🔔 Notificaciones vía Discord, Telegram o Consola
- 🎨 Interfaz de consola limpia con emojis
- ⚙️ Configuración flexible mediante variables de entorno
- 🔄 Detección inteligente de cambios de estado
- 💻 Construido con TypeScript y Node.js

## 📋 Requisitos

- Node.js 20 LTS o superior
- npm o yarn

## 🚀 Instalación

1. **Clonar o descargar el proyecto**

2. **Instalar dependencias:**
```bash
npm install
```

3. **Configurar variables de entorno:**
```bash
cp .env.example .env
```

4. **Editar el archivo `.env`** con tu configuración preferida (ver sección de Configuración)

## ⚙️ Configuración

### Variables de Entorno

Edita el archivo `.env` con tus preferencias:

```env
# Intervalo de verificación (en minutos)
CHECK_INTERVAL_MINUTES=2

# Días a verificar desde hoy
DAYS_TO_CHECK=30

# Modo headless (true = sin interfaz gráfica, false = ver el navegador)
HEADLESS=true

# Sucursal y servicios (generalmente no necesitas cambiar esto)
SUCURSAL=Municipalidad de Providencia
CENTRO_ATENCION=Licencia de Conducir
SERVICIO=Primera Licencia, Documento Licencia Diplomático

# URL del sistema
BASE_URL=https://agendatuhora.providencia.cl/
```

### Opciones de Notificación

Elige UNA de las siguientes opciones:

#### 1. Consola (Default - No requiere configuración)
```env
NOTIFICATION_TYPE=console
```

#### 2. Discord Webhook
```env
NOTIFICATION_TYPE=discord
DISCORD_WEBHOOK_URL=https://discord.com/api/webhooks/YOUR_WEBHOOK_ID/YOUR_WEBHOOK_TOKEN
```

**Cómo crear un Discord Webhook:**
1. Ve a tu servidor de Discord
2. Click derecho en el canal donde quieres las notificaciones → Editar Canal
3. Ve a Integraciones → Webhooks → Nuevo Webhook
4. Copia la URL del Webhook
5. Pégala en el archivo `.env`

#### 3. Telegram Bot
```env
NOTIFICATION_TYPE=telegram
TELEGRAM_BOT_TOKEN=your_bot_token_here
TELEGRAM_CHAT_ID=your_chat_id_here
```

**Cómo configurar Telegram:**
1. Habla con [@BotFather](https://t.me/botfather) en Telegram
2. Envía `/newbot` y sigue las instrucciones
3. Guarda el token que te da
4. Inicia chat con tu bot
5. Para obtener tu Chat ID, visita: `https://api.telegram.org/bot<YOUR_BOT_TOKEN>/getUpdates`
6. Envía un mensaje a tu bot y refresca la URL anterior
7. Busca el `chat.id` en la respuesta

## 🎮 Uso

### Modo Desarrollo (con hot reload)
```bash
npm run dev
```

### Compilar para Producción
```bash
npm run build
```

### Ejecutar Compilado
```bash
npm start
```

### Ejecutar en Segundo Plano (macOS/Linux)

**Usando nohup:**
```bash
nohup npm start > providencia-check.log 2>&1 &
```

**Usando screen:**
```bash
screen -S providencia-check
npm start
# Presiona Ctrl+A, luego D para desconectar
# Para reconectar: screen -r providencia-check
```

**Usando tmux:**
```bash
tmux new -s providencia-check
npm start
# Presiona Ctrl+B, luego D para desconectar
# Para reconectar: tmux attach -t providencia-check
```

### Detener la Aplicación

Si está corriendo en primer plano: `Ctrl+C`

Si usaste nohup, encuentra el proceso:
```bash
ps aux | grep node
kill <PID>
```

## 📝 Notas Importantes

### ⚠️ Ajustar Selectores HTML

La página de agendatuhora.providencia.cl puede tener una estructura específica. Si la aplicación no detecta correctamente las fechas disponibles, necesitarás:

1. Inspeccionar la página web manualmente
2. Identificar los selectores CSS correctos para las fechas disponibles
3. Actualizar el archivo `src/checker.ts` en la sección de selectores
4. Recompilar la aplicación

### 🔍 Estructura del Código

```
src/
├── index.ts      # Punto de entrada principal
├── checker.ts    # Lógica de scraping/verificación
├── notifier.ts   # Sistema de notificaciones
├── config.ts     # Carga de configuración
└── types.ts      # Definiciones de TypeScript
```

## 🛠️ Tecnologías

- **TypeScript** - Tipado estático
- **Node.js** - Runtime
- **tsx** - Ejecución directa de TypeScript
- **Puppeteer** - Automatización del navegador (headless Chrome)
- **Axios** - Cliente HTTP para notificaciones
- **dotenv** - Gestión de variables de entorno

## 🔍 Cómo Funciona

La aplicación usa Puppeteer para:

1. **Navegar a la página** de agendamiento de Providencia
2. **Seleccionar automáticamente** los dropdowns de Sucursal, Centro de Atención y Servicio
3. **Hacer click en "Siguiente"** para avanzar al calendario
4. **Analizar el datepicker jQuery UI** para detectar fechas clickeables vs deshabilitadas
5. **Verificar 30 días** (configurable) desde la fecha actual
6. **Generar un reporte** día por día mostrando disponibilidad
7. **Notificar** cuando aparecen fechas disponibles

## 📊 Ejemplo de Salida

```
🚀 Iniciando monitor de citas para Licencia de Conducir - Providencia

Configuración:
  Sucursal: Municipalidad de Providencia
  Centro: Licencia de Conducir
  Servicio: Primera Licencia, Documento Licencia Diplomático
  Intervalo: cada 2 minutos
  Notificaciones: discord
  URL: https://agendatuhora.providencia.cl/

Presiona Ctrl+C para detener

[10:30:45] Verificando disponibilidad...
○ Sin fechas disponibles

[10:32:45] Verificando disponibilidad...
✓ 3 fecha(s) disponible(s) encontrada(s)

============================================================
🎉 ¡FECHAS DISPONIBLES ENCONTRADAS!

Sucursal: Municipalidad de Providencia
Centro: Licencia de Conducir
Servicio: Primera Licencia, Documento Licencia Diplomático

Fechas disponibles:
  • 15/11/2025 - 10:00
  • 15/11/2025 - 14:30
  • 16/11/2025 - 09:00

Agenda ahora: https://agendatuhora.providencia.cl/
============================================================
```

## 🤝 Comparación de Opciones de Notificación

| Opción | Pros | Contras | Recomendado para |
|--------|------|---------|------------------|
| **Consola** | Simple, sin configuración | Debes tener la terminal abierta | Desarrollo y pruebas |
| **Discord** | Fácil de configurar, notificaciones push | Requiere servidor Discord | Uso personal |
| **Telegram** | Notificaciones móviles instantáneas | Configuración inicial más compleja | Uso diario, necesitas estar siempre notificado |

## 📄 Licencia

ISC

## 🐛 Solución de Problemas

**La app no detecta fechas disponibles:**
- Verifica que la URL esté correcta
- Inspecciona la página web y ajusta los selectores en `src/checker.ts`
- Aumenta el timeout si la página es lenta

**Notificaciones no llegan:**
- Verifica que las credenciales estén correctas
- Revisa los logs de la consola para errores específicos
- Asegúrate de que el bot de Telegram/Discord tenga permisos

**Error de Node version:**
- Actualiza Node.js a la versión 20 LTS o superior
- Usa `nvm` para gestionar versiones de Node

---

**¡Buena suerte obteniendo tu cita para la licencia! 🚗💨**

