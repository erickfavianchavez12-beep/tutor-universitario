import { NextResponse, type NextRequest } from "next/server";
import { obtenerAcceso } from "@/lib/acceso";
import { crearEjercicioSimilar, ErrorIA } from "@/lib/ia/cliente";

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  const { estado } = await obtenerAcceso();
  if (estado !== "aprobado") {
    return NextResponse.json({ error: "Acceso no autorizado" }, { status: 403 });
  }

  const cuerpo = await request.json().catch(() => null);
  const enunciado = String(cuerpo?.enunciado ?? "").trim().slice(0, 4000);
  const tema = String(cuerpo?.tema ?? "").trim().slice(0, 200);
  if (!enunciado) {
    return NextResponse.json({ error: "Falta el enunciado original." }, { status: 400 });
  }

  try {
    return NextResponse.json(await crearEjercicioSimilar(enunciado, tema));
  } catch (error) {
    const e = error instanceof ErrorIA ? error : new ErrorIA("Error inesperado.");
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}
