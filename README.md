# Highscores API

API mínima para Vercel con Next.js y Supabase.

## Variables de entorno

Configura estas variables en Vercel y en tu entorno local:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `HIGH_SCORES_API_KEY` opcional, solo si quieres proteger el `POST`

## Endpoints

### `POST /api/highscores`

Body JSON:

```json
{
  "name": "Player 1",
  "score": 1234
}
```

Si `HIGH_SCORES_API_KEY` está configurada, envía también el header `x-api-key`.

Respuesta: el score insertado y el leaderboard actualizado con los 10 mejores puntajes.

### `GET /api/highscores`

Devuelve los 10 mejores puntajes ordenados de mayor a menor.

## SQL de Supabase

Aplica el archivo `supabase/schema.sql` en tu proyecto de Supabase. Ese esquema habilita RLS y deja lectura e inserción públicas para `anon`, que es lo que usa esta API.