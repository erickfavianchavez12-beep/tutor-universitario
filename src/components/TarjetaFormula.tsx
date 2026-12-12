"use client";

import type { Formula } from "@/lib/ia/esquema";
import Latex, { FormulaBloque } from "./Latex";

export default function TarjetaFormula({ formula, activa }: { formula: Formula; activa: boolean }) {
  return (
    <div
      id={`formula-${formula.id}`}
      className={`rounded-xl border bg-white p-4 shadow-sm transition ${
        activa ? "border-indigo-500 ring-2 ring-indigo-200" : "border-slate-200"
      }`}
    >
      <p className="text-sm font-semibold text-indigo-700">{formula.nombre}</p>
      <div className="my-2 text-slate-900">
        <FormulaBloque tex={formula.latex} />
      </div>
      <Latex texto={formula.descripcion} className="text-sm text-slate-600" />
    </div>
  );
}
