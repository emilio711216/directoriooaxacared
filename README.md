# Firebase Studio

This is a NextJS starter in Firebase Studio.

To get started, take a look at src/app/page.tsx.

## Testing API Endpoints

Once you have `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `FIREBASE_API_KEY` in your `.env.local`, you can test protected API endpoints from your terminal.

This is useful for debugging or creating custom scripts.

### 1. Obtain Session Cookie

First, exchange the user's `idToken` for a `__session` cookie.

```bash
# REST signInWithPassword → devuelve idToken en JSON
LOGIN_JSON=$(curl -s \
  "https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${FIREBASE_API_KEY}" \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"R{ADMIN_EMAIL}\",\"password\":\"R{ADMIN_PASSWORD}\",\"returnSecureToken\":true}")

# Extrae idToken con jq (si no tienes jq, instala o haz parsing manual)
export ID_TOKEN=$(printf '%s' "$LOGIN_JSON" | jq -r '.idToken')

# Verificación rápida
if [ -z "$ID_TOKEN" ] || [ "$ID_TOKEN" = "null" ]; then
  echo "❌ No se pudo obtener idToken. Revisa FIREBASE_API_KEY / credenciales."
  echo "$LOGIN_JSON"
  exit 1
else
  echo "✅ idToken obtenido."
fi

# Usa el idToken para crear una cookie de sesión en tu app
SESSION_JSON=$(curl -s -X POST "http://localhost:3000/api/auth/session" \
    -H "Content-Type: application/json" \
    -d "{\"idToken\": \"$ID_TOKEN\"}" --cookie-jar cookies.txt)

export SESSION_COOKIE=$(grep '__session' cookies.txt | awk '{print $7}')

if [ -z "$SESSION_COOKIE" ]; then
    echo "❌ No se pudo obtener la cookie de sesión."
    echo "SESSION_JSON: $SESSION_JSON"
    exit 1
else
    echo "✅ Cookie de sesión guardada en 'cookies.txt'."
fi
```

### 2. Make Authenticated Request

Now use the `cookies.txt` file (which contains your `__session` cookie) to make authenticated requests.

**Example: GET request**

```bash
# Llama a un endpoint protegido (ej: listar negocios pendientes)
curl "http://localhost:3000/api/admin/negocios/list-pendientes" \
  --cookie cookies.txt
```

**Example: POST request with data**

```bash
# Llama a un endpoint que requiere un cuerpo (body) JSON
curl -X POST "http://localhost:3000/api/admin/site-settings" \
  --cookie cookies.txt \
  -H "Content-Type: application/json" \
  -d '{"logoUrl": "https://new.logo/url.png"}'
```
