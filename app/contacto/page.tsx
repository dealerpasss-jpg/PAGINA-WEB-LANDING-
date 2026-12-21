import Link from "next/link";
import { database, origin } from "@/lib/academy/server";
import { readPublicCatalogue } from "@/lib/vehicles/publication-server";
import { availabilityCopy } from "@/lib/vehicles/publication";
import ArrowIcon from "@/components/ArrowIcon";
import LeadForm from "@/components/LeadForm";
import { getWhatsappUrl } from "@/lib/analytics";

export const dynamic = "force-dynamic";
export const metadata = { title: "Contacto | DealerPass", description: "Contacta al equipo de DealerPass en Tampa sobre vehículos, formación y acceso a subastas." };

async function inboxAvailable() {
  try {
    origin();
    const { error } = await database().from("contact_inquiries").select("id", { head: true }).limit(1).abortSignal(AbortSignal.timeout(3000));
    return !error;
  } catch {
    return false;
  }
}

export default async function ContactoPage({ searchParams }: { searchParams: Promise<{ vehiculo?: string | string[] }> }) {
  const requested = (await searchParams).vehiculo;
  const vehicleIntent = requested !== undefined;
  const vehicle = typeof requested === "string" && requested.length <= 100
    ? (await readPublicCatalogue()).find(v => v.slug === requested) : undefined;
  const available = vehicle?.availability === "available";
  const canContact = !vehicleIntent || available;
  const formReady = canContact && await inboxAvailable();
  const wa = canContact ? getWhatsappUrl(vehicle ? `Hola, quiero consultar el ${vehicle.title}: https://dealerpasss.com/vehiculos/${vehicle.slug}` : undefined) : "/contacto";

  return <section className="section wrap contact-grid">
    <div>
      <span className="kicker"><i /> DEALERPASS / CONTACTO</span>
      <h1>{vehicleIntent ? (vehicle ? "Consulta de inventario." : "Ficha no disponible.") : <>Hablemos de<br />tu próximo carro.</>}</h1>
      <p>{vehicle ? `${vehicle.title} · ${availabilityCopy[vehicle.availability ?? "unverified"].label}. ${availabilityCopy[vehicle.availability ?? "unverified"].detail}`
        : vehicleIntent ? "Esta consulta no corresponde a una ficha del catálogo."
        : "Estamos en Tampa. Cuéntanos qué carro buscas o pregúntanos por la Academia, el acceso a subastas o tu cuenta."}</p>
      {wa !== "/contacto" && <a className="text-link" href={wa} target="_blank" rel="noopener noreferrer">
        Escribir por WhatsApp <ArrowIcon />
      </a>}
      {vehicle && <Link className="text-link" href={`/vehiculos/${vehicle.slug}`}>Volver a la ficha del carro</Link>}
    </div>
    {formReady ? <LeadForm vehicleSlug={vehicle?.slug} /> : <div className="contact-unavailable">
      <span className="kicker">INVENTARIO DEALERPASS</span>
      <h2>{canContact ? "Formulario no disponible." : "Explora otros carros."}</h2>
      <p>{canContact ? "En este momento no podemos recibir consultas desde el formulario."
        : "No se enviaron datos. Este carro no está disponible para consultas de compra."}</p>
      <Link className="button" href="/vehiculos?disponibilidad=available">Ver vehículos disponibles</Link>
    </div>}
  </section>;
}
