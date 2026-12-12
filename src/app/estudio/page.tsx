import Link from "next/link";
import PanelEstudio from "./PanelEstudio";

// Solo llegan aquí usuarios aprobados (lo controla src/proxy.ts).
export default function Estudio() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Tutor Universitario</h1>
          <p className="text-sm text-slate-600">
            Sube tu problema y entiende cada paso. Toca un paso para resaltar sus fórmulas.
          </p>
        </div>
        <Link href="/" className="text-sm text-slate-500 underline hover:text-slate-800">
          Inicio
        </Link>
      </header>
      <PanelEstudio />
    </main>
  );
}
