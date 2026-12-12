"use client";

import { useState } from "react";
import SubidaImagen from "@/components/SubidaImagen";
import SolucionPasoAPaso from "@/components/SolucionPasoAPaso";
import TarjetaFormula from "@/components/TarjetaFormula";
import Latex from "@/components/Latex";
import type { EjercicioSimilar, Solucion } from "@/lib/ia/esquema";

async function pedir<T>(url: string, init: RequestInit): Promise<T> {
  const r = await fetch(url, init);
  const datos = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(datos.error ?? "Ocurrió un error. Intenta de nuevo.");
  return datos as T;
}

export default function PanelEstudio() {
  const [imagen, setImagen] = useState<File | null>(null);
  const [texto, setTexto] = useState("");
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [solucion, setSolucion] = useState<Solucion | null>(null);
  const [pasoActivo, setPasoActivo] = useState<number | null>(null);

  const [similar, setSimilar] = useState<EjercicioSimilar | null>(null);
  const [cargandoSimilar, setCargandoSimilar] = useState(false);
  const [verRespuesta, setVerRespuesta] = useState(false);

  async function resolver(entrada?: { texto: string }) {
    setCargando(true);
    setError(null);
    setPasoActivo(null);
    try {
      const form = new FormData();
      if (entrada) form.append("texto", entrada.texto);
      else {
        if (imagen) form.append("imagen", imagen);
        if (texto.trim()) form.append("texto", texto.trim());
      }
      const datos = await pedir<Solucion>("/api/resolver", { method: "POST", body: form });
      if (!datos.es_problema) {
        setSolucion(null);
        setError(datos.estrategia || "No encontré un problema legible en la imagen. Prueba con otra foto.");
      } else {
        setSolucion(datos);
        setSimilar(null);
        window.scrollTo({ top: 0, behavior: "smooth" });
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargando(false);
    }
  }

  async function generarSimilar() {
    if (!solucion) return;
    setCargandoSimilar(true);
    setVerRespuesta(false);
    setError(null);
    try {
      const datos = await pedir<EjercicioSimilar>("/api/ejercicio-similar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enunciado: solucion.enunciado, tema: solucion.tema }),
      });
      setSimilar(datos);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setCargandoSimilar(false);
    }
  }

  const formulasActivas = new Set(
    pasoActivo !== null ? solucion?.pasos[pasoActivo]?.formulas ?? [] : []
  );

  return (
    <div className="space-y-8">
      {/* Entrada del problema */}
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:grid-cols-2">
        <SubidaImagen onCambio={setImagen} deshabilitado={cargando} />
        <div className="flex flex-col gap-3">
          <label htmlFor="texto" className="text-sm font-medium text-slate-700">
            ¿Sin foto? Escribe el problema (o agrega una aclaración):
          </label>
          <textarea
            id="texto"
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
            rows={5}
            maxLength={4000}
            placeholder="Ej.: Calcula ∫ x·e^x dx"
            className="flex-1 rounded-lg border border-slate-300 p-3 text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-200"
          />
          <button
            onClick={() => resolver()}
            disabled={cargando || (!imagen && !texto.trim())}
            className="rounded-lg bg-indigo-600 px-4 py-3 font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
          >
            {cargando ? "Resolviendo… (puede tardar unos segundos)" : "Resolver paso a paso"}
          </button>
        </div>
      </section>

      {error && <p className="rounded-lg bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {/* Solución: dos columnas */}
      {solucion && (
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <SolucionPasoAPaso
              solucion={solucion}
              pasoActivo={pasoActivo}
              onPasoActivo={(i) => {
                setPasoActivo(i);
                const id = solucion.pasos[i]?.formulas[0];
                if (id) document.getElementById(`formula-${id}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" });
              }}
            />

            {/* Ejercicio similar */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5">
              <button
                onClick={generarSimilar}
                disabled={cargandoSimilar}
                className="w-full rounded-lg border-2 border-indigo-600 px-4 py-3 font-semibold text-indigo-700 hover:bg-indigo-50 disabled:opacity-50"
              >
                {cargandoSimilar ? "Generando…" : "Generar ejercicio similar de práctica"}
              </button>
              {similar && (
                <div className="mt-4 space-y-3">
                  <Latex texto={similar.enunciado} className="text-slate-900" />
                  <details className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                    <summary className="cursor-pointer font-medium">Ver pista</summary>
                    <Latex texto={similar.pista} className="mt-2" />
                  </details>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => setVerRespuesta((v) => !v)}
                      className="rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-700 hover:bg-slate-50"
                    >
                      {verRespuesta ? "Ocultar respuesta" : "Ver respuesta"}
                    </button>
                    <button
                      onClick={() => resolver({ texto: similar.enunciado })}
                      disabled={cargando}
                      className="rounded-lg bg-slate-800 px-3 py-2 text-sm text-white hover:bg-slate-900 disabled:opacity-50"
                    >
                      Ver solución paso a paso
                    </button>
                  </div>
                  {verRespuesta && (
                    <Latex texto={similar.respuesta_final} className="rounded-lg bg-emerald-50 p-3 text-slate-900" />
                  )}
                </div>
              )}
            </section>
          </div>

          <aside className="space-y-3 lg:sticky lg:top-6 lg:max-h-[calc(100vh-3rem)] lg:self-start lg:overflow-y-auto">
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-500">
              Fórmulas y teoremas aplicados
            </h2>
            {solucion.formulas_lateral.length === 0 && (
              <p className="text-sm text-slate-500">Este problema no usó fórmulas específicas.</p>
            )}
            {solucion.formulas_lateral.map((f) => (
              <TarjetaFormula key={f.id} formula={f} activa={formulasActivas.has(f.id)} />
            ))}
          </aside>
        </div>
      )}
    </div>
  );
}
