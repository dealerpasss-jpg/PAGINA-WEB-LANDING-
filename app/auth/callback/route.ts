import { NextResponse } from "next/server";
import { auth, configured, origin } from "@/lib/academy/server";
import { safeNext } from "@/lib/academy/policy";
import { INVESTOR_HOME, isInvestorDestination } from "@/lib/academy/account-flow";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const next = safeNext(url.searchParams.get("next"));
  const code = url.searchParams.get("code");
  const signup = url.searchParams.get("flow") === "registro" ||
    next.startsWith("/mi-cuenta/perfil?welcome=1") || isInvestorDestination(next);
  if (configured() && code) {
    const { error } = await (await auth()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, origin()));
  }
  const query = new URLSearchParams(signup
    ? { next: isInvestorDestination(next) ? INVESTOR_HOME : "/mi-cuenta",
        message: "El enlace de registro caducó o se abrió en otro navegador. Si ya confirmaste tu correo, inicia sesión. Si no, vuelve a registrarte desde este navegador." }
    : { mode: "recuperar",
        message: "El enlace no es válido o ha caducado. Solicita uno nuevo y ábrelo en el mismo navegador." });
  return NextResponse.redirect(new URL("/ingresar?" + query, origin()));
}
