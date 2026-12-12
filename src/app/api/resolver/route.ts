import { NextResponse, type NextRequest } from "next/server";
import { obtenerAcceso } from "@/lib/acceso";
import { ErrorIA, resolverProblema } from "@/lib/ia/cliente";

export const maxDuration = 60;

const TIPOS = ["image/jpeg", "image/png", "image/webp", "image/heic", "image/heif"];
const MAX_BYTES = 4 * 1024 * 1024; // Vercel acepta hasta ~4.5 MB por petición

export async function POST(request: NextRequest) {
  // El proxy ya valida, pero lo comprobamos otra vez antes de gastar la API.
  const { estado } = await obtenerAcceso();
  if (estado !== "aprobado") {
    return NextResponse.json({ error: "Acceso no autorizado" }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Petición inválida." }, { status: 400 });

  const archivo = form.get("imagen");
  const texto = String(form.get("texto") ?? "").trim().slice(0, 4000);

  let imagen: { base64: string; mimeType: string } | undefined;
  if (archivo instanceof File && archivo.size > 0) {
    if (!TIPOS.includes(archivo.type)) {
      return NextResponse.json({ error: "Formato no soportado. Usa JPG, PNG o WEBP." }, { status: 400 });
    }
    if (archivo.size > MAX_BYTES) {
      return NextResponse.json({ error: "La imagen pesa más de 4 MB." }, { status: 400 });
    }
    imagen = {
      base64: Buffer.from(await archivo.arrayBuffer()).toString("base64"),
      mimeType: archivo.type,
    };
  }

  if (!imagen && !texto) {
    return NextResponse.json({ error: "Sube una imagen o escribe el problema." }, { status: 400 });
  }

  try {
    const solucion = await resolverProblema({ imagen, texto: texto || undefined });
    return NextResponse.json(solucion);
  } catch (error) {
    const e = error instanceof ErrorIA ? error : new ErrorIA("Error inesperado.");
    return NextResponse.json({ error: e.message }, { status: e.status });
  }
}
