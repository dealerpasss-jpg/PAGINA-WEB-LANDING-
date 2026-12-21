import AccountShell from "@/components/AccountShell";
import TeamNav from "@/components/TeamNav";
import { requireTeam } from "@/lib/academy/team-server";
import { database } from "@/lib/academy/server";
import { directoryPage } from "@/lib/academy/team-policy";
import Link from "next/link";

export const dynamic = "force-dynamic";
const PAGE_SIZE = 20;
function displayName(metadata: Record<string, unknown>) {
  return ["first_name", "last_name"]
    .map((key) => typeof metadata[key] === "string" ? metadata[key].trim().slice(0, 100) : "")
    .filter(Boolean).join(" ") || "Sin nombre";
}
async function accountPage(page: number) {
  const db = database();
  const authResult = await db.auth.admin.listUsers({ page, perPage: PAGE_SIZE });
  if (authResult.error) throw authResult.error;
  const users = authResult.data.users;
  const ids = users.map((user) => user.id);
  if (!ids.length) return [];
  const emails = users.flatMap((user) => user.email ? [user.email.toLowerCase()] : []);
  const [profiles, linked, pending] = await Promise.all([
    db.from("profiles").select("id,role").in("id", ids),
    db.from("investment_members").select("user_id").in("user_id", ids).is("revoked_at", null),
    emails.length
      ? db.from("investment_members").select("email").in("email", emails).is("user_id", null).is("revoked_at", null)
      : Promise.resolve({ data: [], error: null }),
  ]);
  if (profiles.error || linked.error || pending.error) throw new Error("Account status unavailable");
  const roles = new Map((profiles.data || []).map((row) => [row.id, row.role]));
  const active = new Set((linked.data || []).map((row) => row.user_id));
  const waiting = new Set((pending.data || []).map((row) => row.email));
  return users.map((user) => ({
    id: user.id,
    name: displayName(user.user_metadata),
    email: user.email || "Sin correo",
    confirmed: !!user.email_confirmed_at,
    profile: roles.has(user.id),
    administrator: roles.get(user.id) === "admin",
    investment: active.has(user.id) ? "Asignado" : waiting.has(user.email?.toLowerCase()) ? "Pendiente de vincular" : "Sin asignar",
  }));
}

export default async function Page({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  await requireTeam("/equipo/cuentas", true);
  const page = directoryPage((await searchParams).page);
  const rows = await accountPage(page).catch(() => null);
  return (
    <AccountShell team kicker="DEALERPASS / ADMINISTRACIÓN" title="Cuentas de DealerPass">
      <TeamNav admin />
      <section className="dashboard-panel">
        <h2>Registro y acceso</h2>
        <p>Consulta si cada cuenta confirmó su correo, si ya tiene perfil y si se vinculó a inversiones. Asigna los vehículos individualmente con el correo confirmado de la cuenta.</p>
        <p>El perfil se crea con el primer acceso confirmado. Una asignación pendiente se vincula al entrar a Inversiones con el correo confirmado.</p>
        <p><Link className="dashboard-cta" href="/mi-cuenta/inversiones">Abrir vehículos y asignar inversionistas</Link></p>
        {rows === null ? <p role="alert">No pudimos consultar las cuentas. Inténtalo nuevamente.</p> : <>
          {!rows.length ? <p>No hay cuentas en esta página.</p> : (
            <div className="team-table-wrap"><table className="team-table">
              <thead><tr><th scope="col">Nombre y correo</th><th scope="col">Confirmación</th><th scope="col">Perfil</th><th scope="col">Inversiones</th></tr></thead>
              <tbody>{rows.map((row) => <tr key={row.id}>
                <th scope="row">{row.name}<br /><small>{row.email}</small>{row.administrator && <><br /><small>Administración</small></>}</th>
                <td>{row.confirmed ? "Confirmado" : "Pendiente"}</td>
                <td>{row.profile ? "Creado" : "Por crear"}</td>
                <td>{row.investment}</td>
              </tr>)}</tbody>
            </table></div>
          )}
          <div className="account-links">
            {page > 1 && <Link href={"/equipo/cuentas?page=" + (page - 1)}>Anterior</Link>}
            <span>Página {page}</span>
            {rows.length === PAGE_SIZE && <Link href={"/equipo/cuentas?page=" + (page + 1)}>Siguiente</Link>}
          </div>
        </>}
      </section>
    </AccountShell>
  );
}
