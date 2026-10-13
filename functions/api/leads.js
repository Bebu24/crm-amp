// Lista las solicitudes guardadas en D1 (binding CRM_DB). Con ?formato=csv descarga un CSV.

const SITIOS = new Set(["Grupo Punto Castillo", "Grupo MyNetics", "Aristelecom"]);
const COLUMNAS = [
  ["creado", "Fecha"],
  ["sitio", "Sitio"],
  ["nombre", "Nombre"],
  ["apellido", "Apellido"],
  ["correo", "Correo"],
  ["telefono", "Teléfono"],
  ["empresa", "Empresa"],
  ["requerimiento", "Requerimiento"],
];
const fecha = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  dateStyle: "short",
  timeStyle: "short",
});

function json(body, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function cell(value, key) {
  let text = String(value ?? "");
  if (key === "creado") text = fecha.format(new Date(`${text.replace(" ", "T")}Z`));
  else if (key !== "telefono" && /^[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

export async function onRequestGet({ request, env }) {
  if (!env.CRM_DB) return json({ error: "config" }, 500);
  const url = new URL(request.url);
  const sitio = url.searchParams.get("sitio");
  const filtrar = Boolean(sitio && SITIOS.has(sitio));
  const statement = env.CRM_DB.prepare(
    `SELECT id, creado, sitio, nombre, apellido, correo, telefono, empresa, requerimiento FROM leads${filtrar ? " WHERE sitio = ?" : ""} ORDER BY id DESC LIMIT 5000`,
  );
  const { results } = await (filtrar ? statement.bind(sitio) : statement).all();

  if (url.searchParams.get("formato") === "csv") {
    const rows = [
      COLUMNAS.map(([, titulo]) => `"${titulo}"`).join(","),
      ...results.map((row) => COLUMNAS.map(([key]) => cell(row[key], key)).join(",")),
    ];
    const hoy = new Date().toISOString().slice(0, 10);
    return new Response(`\uFEFF${rows.join("\r\n")}`, {
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="solicitudes-${hoy}.csv"`,
      },
    });
  }

  return json({ leads: results });
}
