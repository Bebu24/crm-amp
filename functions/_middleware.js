// Protege todo el CRM con usuario y contraseña (variables CRM_USUARIO y CRM_CONTRASENA).

async function digest(value) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function same(a, b) {
  const [x, y] = await Promise.all([digest(a), digest(b)]);
  let diff = 0;
  for (let i = 0; i < x.length; i++) diff |= x[i] ^ y[i];
  return diff === 0;
}

function denied() {
  return new Response("Acceso restringido", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="CRM-AMP", charset="UTF-8"',
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}

export async function onRequest(context) {
  const { request, env } = context;
  const header = request.headers.get("Authorization") ?? "";
  if (!env.CRM_USUARIO || !env.CRM_CONTRASENA || !header.startsWith("Basic ")) return denied();

  let decoded = "";
  try {
    decoded = atob(header.slice(6));
  } catch {
    return denied();
  }
  const separator = decoded.indexOf(":");
  if (separator < 0) return denied();

  const userOk = await same(decoded.slice(0, separator), env.CRM_USUARIO);
  const passOk = await same(decoded.slice(separator + 1), env.CRM_CONTRASENA);
  if (!userOk || !passOk) return denied();

  const response = await context.next();
  const secured = new Response(response.body, response);
  secured.headers.set("X-Robots-Tag", "noindex, nofollow");
  secured.headers.set("Cache-Control", "no-store");
  return secured;
}
