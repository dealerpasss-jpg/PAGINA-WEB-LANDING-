export const INVESTOR_HOME = "/mi-cuenta/inversiones";

export function isInvestorDestination(next: string) {
  return next === INVESTOR_HOME || next.startsWith(INVESTOR_HOME + "/") ||
    next.startsWith(INVESTOR_HOME + "?");
}

export function registrationDestination(next: string) {
  return isInvestorDestination(next)
    ? INVESTOR_HOME
    : "/mi-cuenta/perfil?welcome=1&next=" + encodeURIComponent(next);
}

export function registrationProblem(code: unknown, status?: number) {
  if (status === 429 || code === "over_email_send_rate_limit" || code === "over_request_rate_limit") {
    return "Se alcanzó el límite de envíos. Espera unos minutos antes de volver a intentarlo.";
  }
  if (code === "email_address_not_authorized" || status === 500 || status === 504) {
    return "No pudimos enviar la confirmación. Si vuelve a pasar, avísale al equipo de DealerPass.";
  }
  if (code === "weak_password") return "Elige una contraseña más fuerte de al menos 12 caracteres.";
  if (code === "email_address_invalid" || code === "validation_failed") return "Revisa que el correo esté bien escrito.";
  return "No pudimos crear la cuenta con esos datos. Si ya tienes una cuenta, inicia sesión o recupera tu acceso.";
}

export function signupFailureCode(code: unknown) {
  return typeof code === "string" && /^[a-z0-9_]{1,64}$/.test(code) ? code : "unknown";
}
