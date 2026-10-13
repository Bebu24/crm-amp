"use client";

import { useEffect, useMemo, useState } from "react";

type Lead = {
  id: number;
  creado: string;
  sitio: string;
  nombre: string;
  apellido: string;
  correo: string;
  telefono: string;
  empresa: string;
  requerimiento: string;
};

const SITIOS = ["Grupo Punto Castillo", "Grupo MyNetics", "Aristelecom"];

const fecha = new Intl.DateTimeFormat("es-MX", {
  timeZone: "America/Mexico_City",
  dateStyle: "medium",
  timeStyle: "short",
});

function formatDate(value: string) {
  const date = new Date(`${value.replace(" ", "T")}Z`);
  return Number.isNaN(date.getTime()) ? value : fecha.format(date);
}

function Requerimiento({ texto }: { texto: string }) {
  const [abierto, setAbierto] = useState(false);
  if (!texto) return <span className="text-gray-400">—</span>;
  const largo = texto.length > 140 || texto.includes("\n");
  return (
    <div>
      <p className={`whitespace-pre-line break-words ${abierto ? "" : "line-clamp-3"}`}>{texto}</p>
      {largo && (
        <button type="button" onClick={() => setAbierto((valor) => !valor)} className="mt-1 text-[13px] font-medium text-blue-700 hover:underline">
          {abierto ? "Ver menos" : "Ver todo"}
        </button>
      )}
    </div>
  );
}

export default function Home() {
  const [leads, setLeads] = useState<Lead[] | null>(null);
  const [error, setError] = useState(false);
  const [sitio, setSitio] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [version, setVersion] = useState(0);

  useEffect(() => {
    let active = true;
    fetch("/api/leads", { cache: "no-store" })
      .then((response) => (response.ok ? response.json() : Promise.reject(response.status)))
      .then((data: { leads: Lead[] }) => {
        if (!active) return;
        setLeads(data.leads);
        setError(false);
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [version]);

  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return (leads ?? []).filter((lead) => {
      if (sitio && lead.sitio !== sitio) return false;
      if (!texto) return true;
      return [lead.nombre, lead.apellido, lead.correo, lead.telefono, lead.empresa, lead.requerimiento ?? ""]
        .join(" ")
        .toLowerCase()
        .includes(texto);
    });
  }, [leads, sitio, busqueda]);

  const conteo = (nombre: string) => (leads ?? []).filter((lead) => lead.sitio === nombre).length;
  const csv = `/api/leads?formato=csv${sitio ? `&sitio=${encodeURIComponent(sitio)}` : ""}`;

  return (
    <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-8 md:py-12">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-[13px] font-semibold uppercase tracking-[0.12em] text-gray-500">CRM-AMP</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">Solicitudes de Asesoría</h1>
          <p className="mt-1 text-[15px] text-gray-500">{leads ? `${leads.length} en total` : "Cargando…"}</p>
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setVersion((value) => value + 1)}
            className="rounded-lg bg-white px-4 py-2.5 text-[15px] font-medium ring-1 ring-gray-300 transition-colors hover:bg-gray-50"
          >
            Actualizar
          </button>
          <a href={csv} className="rounded-lg bg-gray-900 px-4 py-2.5 text-[15px] font-medium text-white transition-colors hover:bg-gray-700">
            Exportar CSV
          </a>
        </div>
      </header>

      <div className="mt-8 flex flex-col gap-3 md:flex-row md:items-center">
        <div className="flex flex-wrap gap-2">
          {[{ nombre: "", etiqueta: "Todos", total: leads?.length ?? 0 }, ...SITIOS.map((nombre) => ({ nombre, etiqueta: nombre, total: conteo(nombre) }))].map(
            (opcion) => (
              <button
                key={opcion.etiqueta}
                type="button"
                onClick={() => setSitio(opcion.nombre)}
                className={`rounded-full px-4 py-2 text-[14px] font-medium transition-colors ${
                  sitio === opcion.nombre ? "bg-gray-900 text-white" : "bg-white text-gray-700 ring-1 ring-gray-300 hover:bg-gray-50"
                }`}
              >
                {opcion.etiqueta} <span className="opacity-60">{opcion.total}</span>
              </button>
            ),
          )}
        </div>
        <label className="md:ml-auto md:w-80">
          <span className="sr-only">Buscar</span>
          <input
            type="search"
            value={busqueda}
            onChange={(event) => setBusqueda(event.target.value)}
            placeholder="Buscar en las solicitudes"
            className="w-full rounded-lg bg-white px-4 py-2.5 text-[15px] outline-none ring-1 ring-gray-300 focus:ring-2 focus:ring-gray-900"
          />
        </label>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl bg-white ring-1 ring-gray-200">
        {error ? (
          <p className="p-8 text-[15px] text-red-700">No se pudieron cargar las solicitudes. Intenta con el botón Actualizar.</p>
        ) : leads === null ? (
          <p className="p-8 text-[15px] text-gray-500">Cargando…</p>
        ) : visibles.length === 0 ? (
          <p className="p-8 text-[15px] text-gray-500">{leads.length === 0 ? "Todavía no hay solicitudes." : "Ninguna solicitud coincide con el filtro."}</p>
        ) : (
          <table className="w-full min-w-[1180px] text-left text-[14px]">
            <thead className="border-b border-gray-200 bg-gray-50 text-[13px] uppercase tracking-wide text-gray-500">
              <tr>
                {["Fecha", "Sitio", "Nombre", "Correo", "Teléfono", "Empresa", "Requerimiento"].map((titulo) => (
                  <th key={titulo} scope="col" className="px-4 py-3 font-medium">
                    {titulo}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {visibles.map((lead) => (
                <tr key={lead.id} className="align-top hover:bg-gray-50">
                  <td className="whitespace-nowrap px-4 py-3 text-gray-500">{formatDate(lead.creado)}</td>
                  <td className="whitespace-nowrap px-4 py-3">{lead.sitio}</td>
                  <td className="px-4 py-3 font-medium">
                    {lead.nombre} {lead.apellido}
                  </td>
                  <td className="px-4 py-3">
                    <a href={`mailto:${lead.correo}`} className="text-blue-700 hover:underline">
                      {lead.correo}
                    </a>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <a href={`tel:${lead.telefono.replace(/[^\d+]/g, "")}`} className="text-blue-700 hover:underline">
                      {lead.telefono}
                    </a>
                  </td>
                  <td className="px-4 py-3">{lead.empresa}</td>
                  <td className="w-[34%] min-w-[260px] px-4 py-3 text-gray-700">
                    <Requerimiento texto={lead.requerimiento ?? ""} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
