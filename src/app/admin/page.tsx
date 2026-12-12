import { Suspense } from "react";
import Link from "next/link";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cambiarEstado } from "./acciones";

type Solicitud = {
  id: string;
  email: string;
  carrera: string;
  estado: "pendiente" | "aprobado" | "rechazado";
  fecha_solicitud: string;
};

const ORDEN = { pendiente: 0, aprobado: 1, rechazado: 2 } as const;
const ESTILO = {
  pendiente: "bg-amber-100 text-amber-800",
  aprobado: "bg-emerald-100 text-emerald-800",
  rechazado: "bg-red-100 text-red-700",
} as const;

export default function PanelAdmin() {
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Solicitudes de acceso</h1>
        <Link href="/" className="text-sm text-slate-500 underline">
          Volver al inicio
        </Link>
      </div>
      <Suspense fallback={<p className="mt-6 text-slate-500">Cargando solicitudes…</p>}>
        <TablaSolicitudes />
      </Suspense>
    </main>
  );
}

async function TablaSolicitudes() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("usuarios_acceso")
    .select("id, email, carrera, estado, fecha_solicitud")
    .order("fecha_solicitud", { ascending: false });

  if (error) return <p className="mt-6 text-red-700">Error: {error.message}</p>;

  const solicitudes = ((data ?? []) as Solicitud[]).sort(
    (a, b) => ORDEN[a.estado] - ORDEN[b.estado]
  );

  if (solicitudes.length === 0) {
    return <p className="mt-6 text-slate-500">Todavía no hay solicitudes.</p>;
  }

  return (
    <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-slate-600">
          <tr>
            <th className="px-4 py-3">Correo</th>
            <th className="px-4 py-3">Carrera</th>
            <th className="px-4 py-3">Fecha</th>
            <th className="px-4 py-3">Estado</th>
            <th className="px-4 py-3 text-right">Acciones</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {solicitudes.map((s) => (
            <tr key={s.id}>
              <td className="px-4 py-3 font-medium">{s.email}</td>
              <td className="px-4 py-3">{s.carrera}</td>
              <td className="px-4 py-3 text-slate-500">
                {new Date(s.fecha_solicitud).toLocaleString("es-PE", {
                  timeZone: "America/Lima",
                  dateStyle: "short",
                  timeStyle: "short",
                })}
              </td>
              <td className="px-4 py-3">
                <span className={`rounded-full px-2 py-1 text-xs font-semibold ${ESTILO[s.estado]}`}>
                  {s.estado}
                </span>
              </td>
              <td className="px-4 py-3">
                <div className="flex justify-end gap-2">
                  {s.estado !== "aprobado" && (
                    <form action={cambiarEstado.bind(null, s.id, "aprobado")}>
                      <button className="rounded-lg bg-emerald-600 px-3 py-1 font-semibold text-white hover:bg-emerald-700">
                        Aprobar
                      </button>
                    </form>
                  )}
                  {s.estado !== "rechazado" && (
                    <form action={cambiarEstado.bind(null, s.id, "rechazado")}>
                      <button className="rounded-lg bg-red-600 px-3 py-1 font-semibold text-white hover:bg-red-700">
                        {s.estado === "aprobado" ? "Revocar" : "Rechazar"}
                      </button>
                    </form>
                  )}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
