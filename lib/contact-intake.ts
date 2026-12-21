export type InquiryTopic = "vehiculos" | "academia" | "subastas" | "cuenta" | "otro";
export type Inquiry = { name: string; contact: string; topic: InquiryTopic; message: string; vehicleSlug: string | null };
const topics = ["vehiculos", "academia", "subastas", "cuenta", "otro"] as const;
export function readInquiry(value: unknown): Inquiry | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const body = value as Record<string, unknown>;
  const fields = ["name", "contact", "topic", "message", "vehicleSlug", "consent"] as const;
  if (Object.keys(body).some(k => !fields.some(field => field === k))) return null;
  const name = typeof body.name === "string" ? body.name.trim() : "";
  const rawContact = typeof body.contact === "string" ? body.contact.trim() : "";
  const message = typeof body.message === "string" ? body.message.trim() : "";
  const topic = topics.find(t => t === body.topic);
  const slug = body.vehicleSlug === "" || body.vehicleSlug === undefined ? null : body.vehicleSlug;
  const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/u.test(rawContact);
  const phone = /^[+\d().\s-]{7,30}$/u.test(rawContact) && /^\d{7,15}$/u.test(rawContact.replace(/\D/g, ""));
  if (!name || name.length > 100 || !rawContact || rawContact.length > 254 || (!email && !phone) ||
    message.length < 5 || message.length > 1500 || !topic ||
    (slug !== null && (typeof slug !== "string" || !/^[a-z0-9-]{1,100}$/u.test(slug) || topic !== "vehiculos")) ||
    body.consent !== "on") return null;
  if (/[\u0000-\u001f\u007f]/u.test(name + rawContact) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/u.test(message)) return null;
  return { name, contact: email ? rawContact.toLowerCase() : (rawContact.startsWith("+") ? "+" : "") + rawContact.replace(/\D/g, ""), topic, message, vehicleSlug: slug };
}
