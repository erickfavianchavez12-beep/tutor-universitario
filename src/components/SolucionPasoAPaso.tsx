"use client";

import type { Solucion } from "@/lib/ia/esquema";
import Latex from "./Latex";

export default function SolucionPasoAPaso({
  solucion,
  pasoActivo,
  onPasoActivo,
}: {
  solucion: Solucion;
  pasoActivo: number | null;
  onPasoActivo: (i: number) => void;
}) {
  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">Enunciado</h2>
        <Latex texto={solucion.enunciado} className="mt-2 text-slate-900" />
      </section>

      <section className="rounded-xl border border-amber-200 bg-amber-50 p-5">
        <h2 className="text-xs font-bold uppercase tracking-wide text-amber-700">Estrategia</h2>
        <Latex texto={solucion.estrategia} className="mt-2 text-slate-800" />
      </section>

      <ol className="space-y-3">
        {solucion.pasos.map((paso, i) => (
          <li key={i}>
            <button
              type="button"
              onClick={() => onPasoActivo(i)}
              className={`w-full rounded-xl border bg-white p-5 text-left transition ${
                pasoActivo === i ? "border-indigo-500 ring-2 ring-indigo-100" : "border-slate-200 hover:border-indigo-300"
              }`}
            >
              <div className="flex items-baseline gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-sm font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="font-semibold text-slate-900">{paso.titulo}</h3>
              </div>
              <Latex texto={paso.explicacion} className="mt-3 text-slate-800" />
              {paso.formulas.length > 0 && (
                <p className="mt-3 text-xs text-indigo-600">
                  Usa:{" "}
                  {paso.formulas
                    .map((id) => solucion.formulas_lateral.find((f) => f.id === id)?.nombre)
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              )}
            </button>
          </li>
        ))}
      </ol>

      <section className="rounded-xl border border-emerald-300 bg-emerald-50 p-5">
        <h2 className="text-xs font-bold uppercase tracking-wide text-emerald-700">Respuesta final</h2>
        <Latex texto={solucion.respuesta_final} className="mt-2 text-lg text-slate-900" />
      </section>
    </div>
  );
}
