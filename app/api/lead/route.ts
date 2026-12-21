import { NextResponse } from "next/server";
import { database, sameOrigin } from "@/lib/academy/server";
import { readInquiry } from "@/lib/contact-intake";
import { readPublicCatalogue } from "@/lib/vehicles/publication-server";

const MAX_BYTES = 8192;
const reply = (status: number, error?: string) => NextResponse.json(error ? { ok: false, error } : { ok: true }, { status, headers: { "Cache-Control": "no-store" } });

export async function POST(request: Request) {
  try {
    if (!sameOrigin(request)) return reply(403, "invalid_origin");
  } catch {
    return reply(503, "contact_unavailable");
  }
  if (request.headers.get("content-type")?.split(";")[0].trim() !== "application/json") return reply(415, "invalid_fields");
  const reader = request.body?.getReader();
  if (!reader) return reply(400, "invalid_fields");
  let raw = "", bytes = 0;
  const decoder = new TextDecoder("utf-8", { fatal: true });
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > MAX_BYTES) {
        void reader.cancel().catch(() => {});
        return reply(413, "invalid_fields");
      }
      raw += decoder.decode(value, { stream: true });
    }
    raw += decoder.decode();
  } catch {
    return reply(400, "invalid_fields");
  } finally {
    reader.releaseLock();
  }
  let input: unknown;
  try { input = JSON.parse(raw); } catch { return reply(400, "invalid_fields"); }
  const inquiry = readInquiry(input);
  if (!inquiry) return reply(400, "invalid_fields");
  try {
    if (inquiry.vehicleSlug && !(await readPublicCatalogue()).some(v => v.slug === inquiry.vehicleSlug && v.availability === "available")) {
      return reply(409, "vehicle_unavailable");
    }
    const { data, error } = await database().rpc("submit_contact_inquiry", {
      p_name: inquiry.name,
      p_contact: inquiry.contact,
      p_topic: inquiry.topic,
      p_message: inquiry.message,
      p_vehicle_slug: inquiry.vehicleSlug,
    }).abortSignal(AbortSignal.timeout(6000));
    if (error) return reply(503, "contact_unavailable");
    if (data === "limited") return reply(429, "try_later");
    return data === "saved" || data === "duplicate" ? reply(200) : reply(503, "contact_unavailable");
  } catch {
    return reply(503, "contact_unavailable");
  }
}
