"use client";

import { useRef, useState } from "react";

// Reduce la imagen en el navegador (máx. 1600 px, JPEG) para que suba rápido
// y no pase el límite de Vercel. Si no se puede (p. ej. HEIC), usa el original.
async function comprimir(archivo: File): Promise<File> {
  try {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/jpeg", 0.85));
    if (!blob) return archivo;
    return new File([blob], "problema.jpg", { type: "image/jpeg" });
  } catch {
    return archivo;
  }
}

export default function SubidaImagen({
  onCambio,
  deshabilitado,
}: {
  onCambio: (archivo: File | null) => void;
  deshabilitado?: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [vista, setVista] = useState<string | null>(null);
  const [arrastrando, setArrastrando] = useState(false);

  async function elegir(archivo: File | undefined) {
    if (!archivo || !archivo.type.startsWith("image/")) return;
    const listo = await comprimir(archivo);
    if (vista) URL.revokeObjectURL(vista);
    setVista(URL.createObjectURL(listo));
    onCambio(listo);
  }

  function quitar() {
    if (vista) URL.revokeObjectURL(vista);
    setVista(null);
    onCambio(null);
    if (input.current) input.current.value = "";
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => !deshabilitado && input.current?.click()}
        onKeyDown={(e) => e.key === "Enter" && input.current?.click()}
        onDragOver={(e) => {
          e.preventDefault();
          setArrastrando(true);
        }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => {
          e.preventDefault();
          setArrastrando(false);
          if (!deshabilitado) elegir(e.dataTransfer.files[0]);
        }}
        className={`flex min-h-40 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-4 text-center transition ${
          arrastrando ? "border-indigo-500 bg-indigo-50" : "border-slate-300 bg-white hover:border-indigo-400"
        }`}
      >
        {vista ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={vista} alt="Vista previa del problema" className="max-h-72 rounded-lg object-contain" />
        ) : (
          <>
            <p className="font-medium text-slate-700">Toca para subir o tomar una foto del problema</p>
            <p className="mt-1 text-sm text-slate-500">o arrástrala aquí · JPG, PNG o WEBP</p>
          </>
        )}
      </div>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => elegir(e.target.files?.[0])}
      />
      {vista && !deshabilitado && (
        <button onClick={quitar} className="mt-2 text-sm text-slate-500 underline hover:text-slate-800">
          Quitar imagen
        </button>
      )}
    </div>
  );
}
