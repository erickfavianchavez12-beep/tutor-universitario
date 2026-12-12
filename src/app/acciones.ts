"use server";

import { headers } from "next/headers";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type ResultadoSolicitud = { ok: boolean; mensaje: string } | null;

const EMAIL_VALIDO = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export async function solicitarAcceso(
  _previo: ResultadoSolicitud,
  formData: FormData
): Promise<ResultadoSolicitud> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const carrera = String(formData.get("carrera") ?? "").trim();

  if (!EMAIL_VALIDO.test(email)) {
    return { ok: false, mensaje: "Escribe un correo válido." };
  }
  if (carrera.length < 2 || carrera.length > 120) {
    return { ok: false, mensaje: "Escribe tu carrera o curso." };
  }

  const supabase = await crearClienteServidor();

  // 1) Registra la solicitud como "pendiente" (si ya existe, no cambia nada).
  const { error: errorSolicitud } = await supabase.rpc("solicitar_acceso", {
    p_email: email,
    p_carrera: carrera,
  });
  if (errorSolicitud) {
    console.error(errorSolicitud);
    return { ok: false, mensaje: "No se pudo registrar la solicitud. Intenta de nuevo." };
  }

  // 2) Envía el enlace mágico para comprobar que el correo es suyo.
  const origen = (await headers()).get("origin") ?? "http://localhost:3000";
  const { error: errorCorreo } = await supabase.auth.signInWithOtp({
    email,
    options: { emailRedirectTo: `${origen}/auth/callback` },
  });
  if (errorCorreo) {
    console.error(errorCorreo);
    const msg = errorCorreo.message.toLowerCase();
    let motivo = "Espera un minuto y vuelve a intentarlo.";
    if (msg.includes("rate limit") || errorCorreo.status === 429) {
      motivo = "Se alcanzó el límite de correos por hora. Intenta de nuevo más tarde.";
    } else if (msg.includes("seconds")) {
      motivo = "Ya te enviamos un enlace hace poco. Espera un minuto antes de pedir otro.";
    } else if (msg.includes("signups not allowed") || msg.includes("signup")) {
      motivo = "El registro de nuevos usuarios está desactivado en Supabase.";
    }
    return {
      ok: false,
      mensaje: `Tu solicitud quedó registrada, pero no se pudo enviar el correo. ${motivo} (Detalle: ${errorCorreo.message})`,
    };
  }

  return {
    ok: true,
    mensaje: `Te enviamos un enlace a ${email}. Ábrelo en este mismo navegador para entrar.`,
  };
}
