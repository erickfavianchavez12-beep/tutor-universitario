"use server";

import { revalidatePath } from "next/cache";
import { crearClienteServidor } from "@/lib/supabase/servidor";

// RLS garantiza en la base de datos que solo el admin puede cambiar el estado.
export async function cambiarEstado(id: string, estado: "aprobado" | "rechazado") {
  const supabase = await crearClienteServidor();
  const { data: esAdmin } = await supabase.rpc("es_admin");
  if (esAdmin !== true) throw new Error("No autorizado");

  const { error } = await supabase.from("usuarios_acceso").update({ estado }).eq("id", id);
  if (error) throw new Error(error.message);

  revalidatePath("/admin");
}
