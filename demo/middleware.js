// Candado de la demo pública. Corre en el servidor, antes de servir cualquier archivo.
// ponytail: clave compartida de 4 dígitos sin límite de intentos; sirve para una demo, no para datos reales.
const CLAVE = '2026'
const COOKIE = 'demo_ok=f3a91c7e5d2b48c6'

const pagina = (error) => new Response(`<!doctype html>
<html lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Demo · app de viajes Huatulco</title>
<style>
*{box-sizing:border-box}
body{margin:0;min-height:100dvh;display:grid;place-items:center;padding:16px;background:#f5f4f1;color:#14213d;font-family:Jost,system-ui,sans-serif}
form{width:100%;max-width:340px;background:#fff;border-radius:18px;padding:24px;box-shadow:0 8px 30px rgba(20,33,61,.08)}
h1{margin:0 0 4px;font-size:22px;font-weight:400}
p{margin:0 0 18px;font-size:14px;color:#667}
label{display:block;margin-bottom:6px;font-size:12px;letter-spacing:.08em;text-transform:uppercase;color:#667}
input,button{width:100%;height:48px;border-radius:12px;font:inherit;font-size:16px}
input{border:1px solid #d5d7dc;padding:0 14px;margin-bottom:12px}
button{border:0;background:#14213d;color:#fff;cursor:pointer}
.err{margin:0 0 12px;color:#b3261e}
</style></head>
<body><form method="post">
<h1>App de viajes Huatulco</h1>
<p>Demo privada. Escribe la clave para entrar.</p>
<label for="clave">Clave</label>
<input id="clave" name="clave" type="password" inputmode="numeric" autocomplete="off" required autofocus>
${error ? '<p class="err" role="alert">Clave incorrecta.</p>' : ''}
<button>Entrar</button>
</form></body></html>`, {
  status: 401,
  headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
})

export default async function middleware(req) {
  const cookies = (req.headers.get('cookie') || '').split(/;\s*/)
  if (cookies.includes(COOKIE)) return

  if (req.method !== 'POST') return pagina(false)

  const datos = await req.formData().catch(() => null)
  if (datos?.get('clave') !== CLAVE) return pagina(true)

  return new Response(null, {
    status: 303,
    headers: {
      location: req.url,
      'set-cookie': `${COOKIE}; Path=/; Max-Age=2592000; HttpOnly; Secure; SameSite=Lax`,
    },
  })
}

export const config = { matcher: '/:path*' }
