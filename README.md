# Cuna Café

Sistema de ventas, caja e inventario para la cafetería.

**Stack:** React + Vite + TypeScript · Tailwind CSS · Supabase (Auth + Postgres + RLS) · react-router-dom · lucide-react · Vercel.

## Correr el proyecto en la computadora

```bash
npm install      # solo la primera vez (o cuando cambie package.json)
npm run dev      # abre http://localhost:5173
```

## Conectar Supabase

1. Copia `.env.example` como `.env.local`.
2. Pon ahí la URL y la clave **anon public** (Supabase → Project Settings → API).
3. Reinicia `npm run dev`.

> `.env.local` **nunca** se sube a GitHub. La clave `service_role` jamás va en el proyecto.

## Base de datos

Los SQL están en `supabase/`, numerados. Se pegan en Supabase → SQL Editor, en orden.
Toda tabla nueva lleva RLS + políticas + GRANT en el mismo bloque.

## Estructura

```
src/
  components/   piezas reutilizables (layout, sidebar, modales...)
  contexts/     sesión y perfil del usuario (Supabase Auth)
  hooks/        useAuth
  lib/          cliente de Supabase y helpers
  pages/        una página por ruta
supabase/       scripts SQL
```
