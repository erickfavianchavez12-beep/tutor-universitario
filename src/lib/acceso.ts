import { crearClienteServidor } from "@/lib/supabase/servidor";

export type EstadoAcceso = "pendiente" | "aprobado" | "rechazado" | null;

// Devuelve el correo de la sesión y su estado de acceso.
export async function obtenerAcceso() {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.auth.getClaims();
  const email = (data?.claims?.email as string | undefined) ?? null;
  if (!email) return { email: null, estado: null as EstadoAcceso, esAdmin: false };

  const [{ data: estado }, { data: esAdmin }] = await Promise.all([
    supabase.rpc("mi_estado_acceso"),
    supabase.rpc("es_admin"),
  ]);

  return {
    email,
    estado: (estado ?? null) as EstadoAcceso,
    esAdmin: esAdmin === true,
  };
}
