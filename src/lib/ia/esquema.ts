// Formato que debe devolver la IA. Todo texto puede llevar LaTeX entre $...$ o $$...$$.

export type Formula = {
  id: string;
  nombre: string;
  latex: string;
  descripcion: string;
};

export type Paso = {
  titulo: string;
  explicacion: string;
  formulas: string[]; // ids de formulas_lateral usadas en este paso
};

export type Solucion = {
  es_problema: boolean;
  area: string;
  tema: string;
  enunciado: string;
  estrategia: string;
  pasos: Paso[];
  respuesta_final: string;
  formulas_lateral: Formula[];
};

export type EjercicioSimilar = {
  enunciado: string;
  pista: string;
  respuesta_final: string;
};

const texto = { type: "string" } as const;

export const ESQUEMA_SOLUCION = {
  type: "object",
  properties: {
    es_problema: {
      type: "boolean",
      description: "false si la imagen no contiene un problema académico legible",
    },
    area: {
      type: "string",
      enum: [
        "calculo_diferencial",
        "calculo_integral",
        "calculo_multivariable",
        "algebra_lineal",
        "ecuaciones_diferenciales",
        "fisica",
        "otro",
      ],
    },
    tema: texto,
    enunciado: texto,
    estrategia: texto,
    pasos: {
      type: "array",
      items: {
        type: "object",
        properties: {
          titulo: texto,
          explicacion: texto,
          formulas: { type: "array", items: texto },
        },
        required: ["titulo", "explicacion", "formulas"],
      },
    },
    respuesta_final: texto,
    formulas_lateral: {
      type: "array",
      items: {
        type: "object",
        properties: {
          id: texto,
          nombre: texto,
          latex: texto,
          descripcion: texto,
        },
        required: ["id", "nombre", "latex", "descripcion"],
      },
    },
  },
  required: [
    "es_problema",
    "area",
    "tema",
    "enunciado",
    "estrategia",
    "pasos",
    "respuesta_final",
    "formulas_lateral",
  ],
} as const;

export const ESQUEMA_SIMILAR = {
  type: "object",
  properties: { enunciado: texto, pista: texto, respuesta_final: texto },
  required: ["enunciado", "pista", "respuesta_final"],
} as const;

const esTexto = (v: unknown): v is string => typeof v === "string";

// Validación ligera: descarta respuestas mal formadas de la IA.
export function validarSolucion(dato: unknown): Solucion | null {
  if (!dato || typeof dato !== "object") return null;
  const s = dato as Record<string, unknown>;
  if (typeof s.es_problema !== "boolean") return null;
  if (![s.area, s.tema, s.enunciado, s.estrategia, s.respuesta_final].every(esTexto)) return null;
  if (!Array.isArray(s.pasos) || !Array.isArray(s.formulas_lateral)) return null;

  const pasos = s.pasos.filter(
    (p): p is Paso =>
      !!p && esTexto(p.titulo) && esTexto(p.explicacion) && Array.isArray(p.formulas)
  );
  const formulas = s.formulas_lateral.filter(
    (f): f is Formula =>
      !!f && esTexto(f.id) && esTexto(f.nombre) && esTexto(f.latex) && esTexto(f.descripcion)
  );
  return { ...(s as unknown as Solucion), pasos, formulas_lateral: formulas };
}

export function validarSimilar(dato: unknown): EjercicioSimilar | null {
  if (!dato || typeof dato !== "object") return null;
  const s = dato as Record<string, unknown>;
  if (![s.enunciado, s.pista, s.respuesta_final].every(esTexto)) return null;
  return s as unknown as EjercicioSimilar;
}
