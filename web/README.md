# patiosabe.com

Página estática (HTML, CSS y JavaScript propio, sin librerías ni analítica) en Cloudflare Workers con
archivos estáticos. No hay código de servidor ni Vercel.

- `wrangler.jsonc`: configuración. `/privacidad` abre sin diagonal final; lo que no existe muestra `404.html`.
- `_headers`: seguridad y caché (30 días en `img/` y `fuentes/`: al cambiar un archivo, cambia su nombre).
- `.assetsignore`: lo que **no** se publica. Incluye `fuentes/`: son letras de prueba sin licencia web,
  así que la página usa la letra del sistema. Al comprar la licencia, quita esa línea.

## Cambiar textos

Las páginas se generan: no edites los `.html` a mano. Los legales salen de `docs/legal/*.md`; la portada, de
`herramientas/portada.html`; lo demás, de `herramientas/generar.py`. Los estilos compartidos están en
`estilos.css` y los de la portada en `portada.css`. Autor y licencia de cada foto: `herramientas/fotos-licencias.json`. Desde la carpeta del proyecto:

    python3 web/herramientas/generar.py

Después hay que volver a publicar.

## Verla en local

    cd web && npx wrangler dev

Abre http://localhost:8787 (se cierra con Ctrl+C). Así se ven también las cabeceras y el 404.

## Antes de publicar

- Fecha en `[FECHA DE PUBLICACIÓN]` (privacidad y términos), correr el generador.
- Revisión legal.
- `hola@patiosabe.com` y `soporte@patiosabe.com` reciben correo.
- Licencia **web** de Editorial New y Neue Montreal (sin ella se puede publicar con la letra del sistema).

## Publicar

**Importante: no toques ningún registro MX ni TXT en Cloudflare. Son del correo.**

### 1. Subir la página (elige una forma)

**A. Con un comando, desde la Mac** (recomendada: es la única que podrá subir las letras, que no están en git):

    cd web && npx wrangler deploy

La primera vez abre el navegador para entrar a Cloudflare; elige la cuenta de los dominios y pulsa **Allow**.

Antes: en dash.cloudflare.com → `patiosabe.com` → **DNS → Records**, borra los registros A, AAAA o CNAME
cuyo nombre sea `@` / `patiosabe.com` (solo esos tipos). El comando crea el correcto.

**B. Solo con clics** (la carpeta `web/` ya debe estar en GitHub):

1. dash.cloudflare.com → **Workers & Pages** → **Create application** → **GitHub**, autoriza y elige el repositorio.
2. Nombre del proyecto: `patiosabe` (igual que en `wrangler.jsonc`). Root directory: `web`.
   Build command: vacío. Deploy command: `npx wrangler deploy`.
3. **Save and Deploy**. Desde ahí, cada cambio que llegue a `main` se publica solo.

Borra antes los mismos registros DNS que en A. Si el dominio no aparece al terminar:
**Workers & Pages → patiosabe → Settings → Domains & Routes → Add → Custom Domain**,
escribe `patiosabe.com` → **Add Custom Domain**.

### 2. Registros para los dominios que redirigen

**DNS → Records → Add record**. Borra antes otros A, AAAA o CNAME con ese mismo nombre.

| Zona | Type | Name | IPv4 address | Proxy status |
|---|---|---|---|---|
| patiosabe.com | A | `www` | `192.0.2.0` | Proxied (nube naranja) |
| patiosabe.mx | A | `@` | `192.0.2.0` | Proxied (nube naranja) |
| patiosabe.mx | A | `www` | `192.0.2.0` | Proxied (nube naranja) |

`192.0.2.0` es una dirección de relleno: Cloudflare contesta antes de llegar a ella.

### 3. Redirect Rules (tres reglas)

Entra a la zona → **Rules → Overview → Create rule → Redirect Rule**. En **When incoming requests match**
elige **Wildcard pattern**. En las tres: **Status code** `301` y **Preserve query string** activado. **Deploy**.

| Zona | Rule name | Request URL | Target URL |
|---|---|---|---|
| patiosabe.com | www a raíz | `http*://www.patiosabe.com/*` | `https://patiosabe.com/${2}` |
| patiosabe.mx | mx a com | `http*://patiosabe.mx/*` | `https://patiosabe.com/${2}` |
| patiosabe.mx | www mx a com | `http*://www.patiosabe.mx/*` | `https://patiosabe.com/${2}` |

### 4. Forzar https

En `patiosabe.com`: **SSL/TLS → Edge Certificates → Always Use HTTPS**, activado
(el modo en SSL/TLS Overview no debe estar en Off).

## Comprobar

    curl -sI https://patiosabe.com                          # 200, con content-security-policy
    curl -sI https://patiosabe.com/privacidad               # 200
    curl -sI https://patiosabe.com/no-existe                # 404
    curl -sI http://patiosabe.com                           # 301 a https
    curl -sI "https://patiosabe.mx/privacidad?a=1"          # 301 a https://patiosabe.com/privacidad?a=1
    curl -sI https://www.patiosabe.mx                       # 301 a https://patiosabe.com/
    curl -sI https://www.patiosabe.com/terminos             # 301 a https://patiosabe.com/terminos
    curl -sI https://patiosabe.com/README.md                # 404

Después: pon `https://patiosabe.com/privacidad` en `EXPO_PUBLIC_PRIVACY_URL` y usa `/soporte`
y `/eliminar-cuenta` en las fichas de las tiendas.
