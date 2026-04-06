# Sena Platform Back

Backend en NestJS inspirado en la estructura de `rapyfact-back`, adaptado para una plataforma educativa con 3 roles:

- `administrador`
- `instructor`
- `estudiante`

## 1) Instalar dependencias

```bash
yarn install
```

## 2) Variables de entorno

```bash
cp .env.example .env
```

## 3) Ejecutar en desarrollo

```bash
yarn migrations:run
yarn dev
```

API base:

- `http://localhost:3000/api`

## Endpoints principales

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/confirm` (`/confirm-email` alternativo)
- `POST /api/auth/resend-confirmation` (`/resend-email` alternativo)
- `GET /api/auth/me`
- `GET /api/roles`
- `POST /api/roles` (solo administrador)
- `GET /api/users` (solo administrador)
- `GET /api/users/instructors` (solo administrador)
- `GET /api/users/students` (solo administrador)
- `GET /api/users/my-students` (solo instructor)
- `POST /api/users` (solo administrador)
- `PATCH /api/users/:id/instructor` (solo administrador)
- `PATCH /api/users/:id` (solo administrador)
- `DELETE /api/users/:id` (solo administrador)

## Seed inicial

Al iniciar la app se crean automáticamente:

- Roles base (`administrador`, `instructor`, `estudiante`).
- Usuario admin inicial desde `.env`.

## Comandos de migraciones

```bash
yarn migrations:run
yarn migrations:revert
yarn migrations:create
yarn migrations:generate
```

## Confirmación por correo

El registro público (`/auth/register`) no inicia sesión automáticamente.  
La API envía correo de confirmación y bloquea login hasta confirmar.

Variables de correo (SMTP) en `.env`:

- `MAIL_HOST`
- `MAIL_PORT`
- `MAIL_SECURE`
- `MAIL_USER`
- `MAIL_PASSWORD`
- `MAIL_FROM`
- `FRONT_URL`

## Nota

La base se gestiona por migraciones (`DB_SYNC=false`) para mantener trazabilidad tipo Rapyfact.
