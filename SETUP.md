# 🚀 Guía de Inicio Rápido

## Setup en 3 pasos

### 1️⃣ Instalar
```bash
npm install
cp .env.example .env
```

### 2️⃣ Configurar Notificaciones (Elige una opción)

#### Opción A: Consola (Ya configurada por defecto)
No necesitas hacer nada más. Listo para usar.

#### Opción B: Discord
1. Crea un Webhook en tu servidor Discord
2. Edita `.env`:
```env
NOTIFICATION_TYPE=discord
DISCORD_WEBHOOK_URL=tu_webhook_url_aqui
```

#### Opción C: Telegram
1. Crea un bot con [@BotFather](https://t.me/botfather)
2. Obtén tu Chat ID
3. Edita `.env`:
```env
NOTIFICATION_TYPE=telegram
TELEGRAM_BOT_TOKEN=tu_token_aqui
TELEGRAM_CHAT_ID=tu_chat_id_aqui
```

### 3️⃣ Ejecutar
```bash
# Desarrollo (con hot reload)
npm run dev

# Producción (compilar primero)
npm run build
npm start
```

## 🔄 Ejecutar en Segundo Plano

### macOS/Linux
```bash
# Screen (recomendado)
screen -S providencia
npm start
# Ctrl+A, luego D para desconectar

# Para reconectar
screen -r providencia
```

### Windows
```bash
# PowerShell
Start-Process -NoNewWindow npm -ArgumentList "start"
```

## ⚙️ Ajustes Opcionales

Edita `.env` para cambiar:
- `CHECK_INTERVAL_MINUTES` - Frecuencia de verificación (default: 2)
- Otros parámetros según necesidad

## 📖 Documentación Completa

Ver [README.md](./README.md) para información detallada.

