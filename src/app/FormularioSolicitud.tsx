"use client";

import { useActionState } from "react";
import { solicitarAcceso, type ResultadoSolicitud } from "./acciones";

export default function FormularioSolicitud() {
  const [resultado, enviar, enviando] = useActionState<ResultadoSolicitud, FormData>(
    solicitarAcceso,
    null
  );

  return (
    <form action={enviar} className="space-y-4">
      <div>
        <label htmlFor="email" className="block text-sm font-medium text-slate-700">
          Correo universitario o personal
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="tu@universidad.edu"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>
      <div>
        <label htmlFor="carrera" className="block text-sm font-medium text-slate-700">
          Carrera o curso
        </label>
        <input
          id="carrera"
          name="carrera"
          type="text"
          required
          minLength={2}
          maxLength={120}
          placeholder="Ingeniería Civil, Cálculo II…"
          className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
        />
      </div>
      <button
        type="submit"
        disabled={enviando}
        className="w-full rounded-lg bg-indigo-600 px-4 py-2 font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
      >
        {enviando ? "Enviando…" : "Solicitar acceso"}
      </button>
      {resultado && (
        <p
          role="status"
          className={`rounded-lg p-3 text-sm ${
            resultado.ok ? "bg-emerald-50 text-emerald-800" : "bg-red-50 text-red-700"
          }`}
        >
          {resultado.mensaje}
        </p>
      )}
    </form>
  );
}
