"use client";

import { useState } from "react";
import Link from "next/link";
import { track } from "@/lib/analytics";

type Status = "idle" | "submitting" | "success" | "error";
const inputClass = "mt-1 w-full rounded-md border border-edge bg-black px-3 py-3 text-base text-cream outline-none focus:border-neon";
const errors: Record<string, string> = {
  invalid_fields: "Revisa el nombre, el correo o teléfono y el mensaje.",
  vehicle_unavailable: "La disponibilidad del carro cambió. Actualiza la ficha antes de volver a enviar.",
  try_later: "Recibimos varias solicitudes recientemente. Intenta de nuevo en unos minutos.",
};

export default function LeadForm({ vehicleSlug }: { vehicleSlug?: string }) {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "submitting") return;
    const form = new FormData(event.currentTarget);
    setStatus("submitting");
    setError("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(Object.fromEntries(form.entries())),
        signal: AbortSignal.timeout(11000),
      });
      const result = await res.json();
      if (!res.ok || result.ok !== true) {
        setError(errors[result.error as string] ?? "");
        setStatus("error");
        return;
      }
      setStatus("success");
      try { track("submit_lead"); } catch { /* Analytics must not change the delivery state. */ }
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") return <div className="card border-neon" role="status">
    <h2>Recibimos tu consulta.</h2>
    <p>El equipo de DealerPass puede verla en su bandeja. Te responderemos usando el contacto que nos dejaste.</p>
    <Link className="text-link" href="/vehiculos">Volver al inventario</Link>
  </div>;

  return <form onSubmit={handleSubmit} className="lead-form card grid gap-4 sm:grid-cols-2">
    <h2 className="sm:col-span-2">Escríbenos</h2>
    <label className="block">
      <span className="text-sm font-medium text-muted">Nombre</span>
      <input name="name" required maxLength={100} autoComplete="name" className={inputClass} />
    </label>
    <label className="block">
      <span className="text-sm font-medium text-muted">Correo o teléfono</span>
      <input name="contact" required maxLength={254} className={inputClass} />
    </label>
    {vehicleSlug ? <>
      <input type="hidden" name="topic" value="vehiculos" />
      <input type="hidden" name="vehicleSlug" value={vehicleSlug} />
    </> : <label className="block sm:col-span-2">
      <span className="text-sm font-medium text-muted">¿Sobre qué quieres hablar?</span>
      <select name="topic" className={inputClass} defaultValue="vehiculos">
        <option value="vehiculos">Compra de un carro</option>
        <option value="academia">Academia DealerPass</option>
        <option value="subastas">Acceso a subastas</option>
        <option value="cuenta">Mi cuenta o mis inversiones</option>
        <option value="otro">Otro tema</option>
      </select>
    </label>}
    <label className="block sm:col-span-2">
      <span className="text-sm font-medium text-muted">Tu mensaje</span>
      <textarea name="message" required minLength={5} maxLength={1500} rows={5} className={inputClass} placeholder="Cuéntanos cómo podemos ayudarte. No incluyas contraseñas ni datos de pago." />
    </label>
    <label className="flex items-start gap-2.5 sm:col-span-2">
      <input type="checkbox" name="consent" required className="mt-1" />
      <span className="text-sm leading-relaxed text-cream/70">
        Acepto que DealerPass use estos datos para responder mi consulta. He leído la <Link href="/legal/privacidad" className="text-neon underline">Política de privacidad</Link>.
      </span>
    </label>
    {status === "error" && <p role="alert" className="text-sm text-red-400 sm:col-span-2">
      {error || "No pudimos enviar tu consulta. Tus datos siguen aquí; vuelve a intentarlo en unos minutos."}
    </p>}
    <button type="submit" disabled={status === "submitting"} className="btn-primary sm:col-span-2">
      {status === "submitting" ? "Enviando…" : "Enviar consulta"}
    </button>
  </form>;
}
