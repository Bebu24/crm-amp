-- Tabla del CRM. Ejecutar una sola vez en la consola de la base de datos D1 "crm".
CREATE TABLE IF NOT EXISTS leads (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creado TEXT NOT NULL DEFAULT (datetime('now')),
  sitio TEXT NOT NULL,
  nombre TEXT NOT NULL,
  apellido TEXT NOT NULL,
  correo TEXT NOT NULL,
  telefono TEXT NOT NULL,
  empresa TEXT NOT NULL,
  requerimiento TEXT NOT NULL DEFAULT ''
);

CREATE INDEX IF NOT EXISTS idx_leads_sitio ON leads (sitio);

-- Si la tabla se creó antes de que existiera la columna "requerimiento", ejecutar una sola vez:
-- ALTER TABLE leads ADD COLUMN requerimiento TEXT NOT NULL DEFAULT '';
