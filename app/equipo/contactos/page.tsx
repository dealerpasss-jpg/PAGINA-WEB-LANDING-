import Link from "next/link";
import AccountShell from "@/components/AccountShell";
import { database, requireIdentity } from "@/lib/academy/server";

export const dynamic = "force-dynamic";

const topicLabels: Record<string, string> = {
  vehiculos: "Compra de un carro", academia: "Academia",
  subastas: "Acceso a subastas", cuenta: "Cuenta e inversiones", otro: "Otro tema",
};

export default async function ContactInboxPage() {
  const who = await requireIdentity("/equipo/contactos");
  if (who.profile.role !== "admin") return <AccountShell title="Área exclusiva de administración.">
    <Link href="/mi-cuenta">Volver a mi espacio</Link>
  </AccountShell>;

  const result = await database().from("contact_inquiries")
    .select("id,created_at,name,contact,topic,message,vehicle_slug")
    .order("created_at", { ascending: false }).limit(100)
    .abortSignal(AbortSignal.timeout(6000));
  const formatDate = new Intl.DateTimeFormat("es-US", { dateStyle: "medium", timeStyle: "short", timeZone: "America/New_York" });

  return <AccountShell team kicker="DEALERPASS / CONSULTAS" title="Bandeja de contacto.">
    <Link className="text-link" href="/equipo">Volver al centro de operaciones</Link>
    <p>Hasta 100 consultas recientes, con hora de Tampa. Responde usando el contacto que dejó la persona.</p>
    {result.error ? <p role="alert">No pudimos abrir la bandeja. Verifica que el servicio de contacto esté activo.</p>
      : !result.data?.length ? <p>Todavía no hay consultas.</p>
      : result.data.map(item => <article className="account-card" key={item.id}>
        <p><strong>{item.name}</strong> · {topicLabels[item.topic] ?? "Consulta"} · <time dateTime={item.created_at}>{formatDate.format(new Date(item.created_at))}</time></p>
        <p style={{ overflowWrap: "anywhere" }}><strong>Contacto:</strong> {item.contact}</p>
        {item.vehicle_slug && <p><Link href={`/vehiculos/${item.vehicle_slug}`}>Ver ficha consultada</Link></p>}
        <p style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere" }}>{item.message}</p>
      </article>)}
  </AccountShell>;
}
