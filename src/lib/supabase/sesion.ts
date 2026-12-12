import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

// Usado por src/proxy.ts: refresca la sesión en cada petición y
// devuelve el cliente de Supabase, el usuario y la respuesta a enviar.
export async function actualizarSesion(request: NextRequest) {
  let respuesta = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(lista, headers) {
          lista.forEach(({ name, value }) => request.cookies.set(name, value));
          respuesta = NextResponse.next({ request });
          lista.forEach(({ name, value, options }) =>
            respuesta.cookies.set(name, value, options)
          );
          Object.entries(headers ?? {}).forEach(([clave, valor]) =>
            respuesta.headers.set(clave, valor)
          );
        },
      },
    }
  );

  // getClaims() valida el token; no lo quites ni pongas código antes.
  const { data } = await supabase.auth.getClaims();
  const email = (data?.claims?.email as string | undefined) ?? null;

  return { supabase, email, respuesta: () => respuesta };
}
