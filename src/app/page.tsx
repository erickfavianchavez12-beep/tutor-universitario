import { Suspense } from "react";
import Link from "next/link";
import { obtenerAcceso } from "@/lib/acceso";
import FormularioSolicitud from "./FormularioSolicitud";

export default function Inicio() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-6 py-12">
      <h1 className="text-3xl font-bold tracking-tight">Tutor Universitario</h1>
      <p className="mt-2 text-slate-600">
        Sube la foto de un problema de cálculo, álgebra lineal, ecuaciones diferenciales o
        física y entiende la solución paso a paso, con las fórmulas y teoremas que se usan.
      </p>
      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <Suspense fallback={<p className="text-sm text-slate-500">Cargando…</p>}>
          <EstadoUsuario />
        </Suspense>
      </div>
    </main>
  );
}

async function EstadoUsuario() {
  const { email, estado, esAdmin } = await obtenerAcceso();

  if (!email) return <FormularioSolicitud />;

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Sesión iniciada como <strong className="text-slate-800">{email}</strong>
      </p>

      {estado === "aprobado" && (
        <Link
          href="/estudio"
          className="block rounded-lg bg-indigo-600 px-4 py-2 text-center font-semibold text-white hover:bg-indigo-700"
        >
          Ir a estudiar
        </Link>
      )}
      {estado === "pendiente" && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Tu solicitud está en revisión. Podrás entrar en cuanto sea aprobada; recarga esta
          página más tarde.
        </p>
      )}
      {estado === "rechazado" && (
        <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
          Tu solicitud no fue aprobada.
        </p>
      )}
      {estado === null && (
        <p className="rounded-lg bg-slate-100 p-3 text-sm text-slate-700">
          No encontramos una solicitud para este correo. Cierra sesión y envía el formulario.
        </p>
      )}
      {esAdmin && (
        <Link
          href="/admin"
          className="block rounded-lg border border-slate-300 px-4 py-2 text-center font-medium text-slate-800 hover:bg-slate-50"
        >
          Panel de administrador
        </Link>
      )}

      <form action="/auth/salir" method="post">
        <button type="submit" className="text-sm text-slate-500 underline hover:text-slate-800">
          Cerrar sesión
        </button>
      </form>
    </div>
  );
}
