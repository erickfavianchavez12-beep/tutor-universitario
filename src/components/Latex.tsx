"use client";

import katex from "katex";
import { Fragment, useMemo } from "react";

// Renderiza texto con matemáticas: $...$ en línea y $$...$$ en bloque.
// El texto normal se muestra como texto (React lo escapa); solo KaTeX genera HTML.
function renderizar(tex: string, bloque: boolean) {
  return katex.renderToString(tex, {
    displayMode: bloque,
    throwOnError: false,
    strict: "ignore",
    trust: false,
  });
}

export default function Latex({ texto, className }: { texto: string; className?: string }) {
  const trozos = useMemo(() => {
    const partes: { tipo: "texto" | "linea" | "bloque"; valor: string }[] = [];
    const regex = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\$([^$\n]+?)\$|\\\(([\s\S]+?)\\\)/g;
    let ultimo = 0;
    for (const m of texto.matchAll(regex)) {
      if (m.index! > ultimo) partes.push({ tipo: "texto", valor: texto.slice(ultimo, m.index) });
      const bloque = m[1] ?? m[2];
      partes.push(
        bloque !== undefined
          ? { tipo: "bloque", valor: bloque }
          : { tipo: "linea", valor: (m[3] ?? m[4])! }
      );
      ultimo = m.index! + m[0].length;
    }
    if (ultimo < texto.length) partes.push({ tipo: "texto", valor: texto.slice(ultimo) });
    return partes;
  }, [texto]);

  return (
    <div className={`whitespace-pre-wrap leading-relaxed ${className ?? ""}`}>
      {trozos.map((t, i) =>
        t.tipo === "texto" ? (
          <Fragment key={i}>{t.valor}</Fragment>
        ) : (
          <span
            key={i}
            className={t.tipo === "bloque" ? "my-2 block overflow-x-auto" : ""}
            dangerouslySetInnerHTML={{ __html: renderizar(t.valor, t.tipo === "bloque") }}
          />
        )
      )}
    </div>
  );
}

export function FormulaBloque({ tex }: { tex: string }) {
  const html = useMemo(() => renderizar(tex.replace(/^\$+|\$+$/g, ""), true), [tex]);
  return <div className="overflow-x-auto" dangerouslySetInnerHTML={{ __html: html }} />;
}
