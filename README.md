# Amigo Invisible de Navidad

Aplicacion web para organizar el Amigo Invisible de Navidad con sorteo secreto por correo electronico y sala de revelacion sincronizada en tiempo real (pantalla grande, celulares via codigo QR o ambos a la vez).

## Stack

- **Next.js (App Router) + TypeScript + Tailwind CSS v4**
- **Neon (PostgreSQL) + Drizzle ORM** (con modo local de pruebas en `.local-data/store.json` cuando `DATABASE_URL` no esta definida en desarrollo)
- **Nodemailer (Gmail SMTP)** para envio de postales navideñas por correo
- **QR SVG** integrado para sincronizar telefonos en vivo

## Configuracion local

1. Instala dependencias:

```bash
npm install
```

2. Copia `.env.example` a `.env.local` y completa tus credenciales (opcional en desarrollo local para probar la interfaz):

```bash
cp .env.example .env.local
```

3. Inicia el servidor de desarrollo:

```bash
npm run dev
```

## Deploy en Vercel + Neon + Gmail

1. Crea una base de datos gratuita en **Neon** y copia el `DATABASE_URL`.
2. En tu cuenta de Google, activa verificacion en 2 pasos y genera una **Contrasena de aplicacion** (`SMTP_USER` y `SMTP_PASS`).
3. Importa el repositorio en **Vercel** y agrega las variables de entorno de `.env.example`:
   - `DATABASE_URL`
   - `SESSION_SECRET` (cadena aleatoria de 32+ caracteres)
   - `SMTP_HOST=smtp.gmail.com`
   - `SMTP_PORT=465`
   - `SMTP_SECURE=true`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `SMTP_FROM`
4. Las tablas en Neon se crean automaticamente en el primer request, o puedes sincronizar el esquema con Drizzle:

```bash
npm run db:push
```

## Comandos utiles

- `npm run dev` — servidor de desarrollo
- `npm test` — pruebas unitarias del sorteo y reglas anti-spoiler
- `npm run lint` — validacion ESLint
- `npm run build` — build de produccion
