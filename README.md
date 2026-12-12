# Tutor Universitario

Plataforma para que estudiantes suban la foto de un problema (cálculo, álgebra lineal, ecuaciones diferenciales, física…) y reciban la solución paso a paso con las fórmulas y teoremas aplicados.

**Stack:** Next.js 16 (App Router) · Tailwind CSS · KaTeX · Supabase (Auth por magic link + Postgres con RLS) · Vercel.

## Rutas
- `/` — solicitud de acceso (correo + carrera) y estado de la solicitud.
- `/admin` — solo el administrador: aprobar, rechazar o revocar solicitudes.
- `/estudio` — solo usuarios aprobados: sube la foto (o escribe el problema) y recibe la solución paso a paso, tarjetas de fórmulas con KaTeX y ejercicios similares de práctica.
- `/api/resolver` y `/api/ejercicio-similar` — llaman a Gemini (plan gratuito).
- `src/proxy.ts` — valida sesión y estado antes de `/estudio`, `/admin` y `/api/*`.

## Configuración
1. Ejecuta `supabase/schema.sql` en el SQL Editor de Supabase (cambia el correo del administrador antes).
2. Variables de entorno (ver `.env.local.example`): `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` y `GEMINI_API_KEY` (clave de https://aistudio.google.com/apikey). Opcional: `GEMINI_MODEL` para cambiar de modelo.
3. En Supabase → Authentication → URL Configuration agrega `https://TU-DOMINIO/auth/callback` (y `http://localhost:3000/auth/callback` para desarrollo).

## Desarrollo local
```
npm install
npm run dev
```
