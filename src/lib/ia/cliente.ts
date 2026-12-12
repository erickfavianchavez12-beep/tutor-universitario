import { ApiError, GoogleGenAI, type Part } from "@google/genai";
import {
  ESQUEMA_SIMILAR,
  ESQUEMA_SOLUCION,
  validarSimilar,
  validarSolucion,
  type EjercicioSimilar,
  type Solucion,
} from "./esquema";
import { INSTRUCCIONES_SIMILAR, INSTRUCCIONES_TUTOR } from "./prompts";

// Modelos del plan gratuito de Gemini. Se puede cambiar con la variable GEMINI_MODEL.
const MODELO_PRINCIPAL = process.env.GEMINI_MODEL || "gemini-3.8-flash";
const MODELO_RESPALDO = "gemini-3.5-flash-lite";

export class ErrorIA extends Error {
  constructor(
    mensaje: string,
    public status = 500
  ) {
    super(mensaje);
  }
}

function cliente() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new ErrorIA("Falta configurar GEMINI_API_KEY en Vercel.", 500);
  return new GoogleGenAI({ apiKey });
}

async function generarJSON(
  partes: Part[],
  instrucciones: string,
  esquema: object
): Promise<unknown> {
  const ia = cliente();
  const modelos = [MODELO_PRINCIPAL, MODELO_RESPALDO];
  let ultimoError: unknown;

  for (const modelo of modelos) {
    try {
      const respuesta = await ia.models.generateContent({
        model: modelo,
        contents: [{ role: "user", parts: partes }],
        config: {
          systemInstruction: instrucciones,
          responseMimeType: "application/json",
          responseJsonSchema: esquema,
          temperature: 0.2,
        },
      });
      const texto = respuesta.text;
      if (!texto) throw new ErrorIA("La IA no devolvió contenido.", 502);
      return JSON.parse(texto);
    } catch (error) {
      ultimoError = error;
      // Si el modelo no existe o se agotó su cuota, probamos el de respaldo.
      if (error instanceof ApiError && [404, 429, 503].includes(error.status)) continue;
      break;
    }
  }

  console.error("Error de Gemini:", ultimoError);
  if (ultimoError instanceof ApiError && ultimoError.status === 429) {
    throw new ErrorIA("Se alcanzó el límite gratuito de la IA. Intenta en unos minutos.", 429);
  }
  if (ultimoError instanceof ErrorIA) throw ultimoError;
  throw new ErrorIA("No se pudo obtener la solución. Intenta de nuevo.", 502);
}

export async function resolverProblema(entrada: {
  imagen?: { base64: string; mimeType: string };
  texto?: string;
}): Promise<Solucion> {
  const partes: Part[] = [];
  if (entrada.imagen) {
    partes.push({ inlineData: { data: entrada.imagen.base64, mimeType: entrada.imagen.mimeType } });
  }
  partes.push({
    text: entrada.texto
      ? `Resuelve este problema:\n${entrada.texto}`
      : "Resuelve el problema de la imagen.",
  });

  const solucion = validarSolucion(await generarJSON(partes, INSTRUCCIONES_TUTOR, ESQUEMA_SOLUCION));
  if (!solucion) throw new ErrorIA("La respuesta de la IA llegó incompleta. Intenta de nuevo.", 502);
  return solucion;
}

export async function crearEjercicioSimilar(enunciado: string, tema: string): Promise<EjercicioSimilar> {
  const partes: Part[] = [{ text: `Tema: ${tema}\nEjercicio original:\n${enunciado}` }];
  const similar = validarSimilar(await generarJSON(partes, INSTRUCCIONES_SIMILAR, ESQUEMA_SIMILAR));
  if (!similar) throw new ErrorIA("La respuesta de la IA llegó incompleta. Intenta de nuevo.", 502);
  return similar;
}
