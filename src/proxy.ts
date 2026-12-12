import { NextResponse, type NextRequest } from "next/server";
import { actualizarSesion } from "@/lib/supabase/sesion";

const RUTAS_ESTUDIANTE = ["/estudio", "/api/resolver", "/api/ejercicio-similar"];
const RUTAS_ADMIN = ["/admin", "/api/admin"];

const empiezaCon = (ruta: string, prefijos: string[]) =>
  prefijos.some((p) => ruta === p || ruta.startsWith(p + "/"));

export async function proxy(request: NextRequest) {
  const { supabase, email, respuesta } = await actualizarSesion(request);
  const ruta = request.nextUrl.pathname;
  const esApi = ruta.startsWith("/api/");

  const negar = (codigo: 401 | 403) =>
    esApi
      ? NextResponse.json({ error: "Acceso no autorizado" }, { status: codigo })
      : NextResponse.redirect(new URL("/", request.url));

  if (empiezaCon(ruta, RUTAS_ADMIN)) {
    if (!email) return negar(401);
    const { data: esAdmin } = await supabase.rpc("es_admin");
    if (esAdmin !== true) return negar(403);
  } else if (empiezaCon(ruta, RUTAS_ESTUDIANTE)) {
    if (!email) return negar(401);
    const { data: estado } = await supabase.rpc("mi_estado_acceso");
    if (estado !== "aprobado") return negar(403);
  }

  return respuesta();
}

export const config = {
  matcher: [
    // Todo excepto archivos estáticos e imágenes.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
