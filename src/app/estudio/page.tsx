import Link from "next/link";

// Solo llegan aquí usuarios aprobados (lo controla src/proxy.ts).
// La interfaz de dos columnas se construye en el Paso 3.
export default function Estudio() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16 text-center">
      <h1 className="text-2xl font-bold">¡Tienes acceso!</h1>
      <p className="mt-2 text-slate-600">
        Aquí irá el resolvedor paso a paso. Lo construimos en el Paso 3.
      </p>
      <Link href="/" className="mt-6 inline-block text-sm text-slate-500 underline">
        Volver al inicio
      </Link>
    </main>
  );
}
