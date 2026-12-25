import Link from 'next/link';
import { redirect } from 'next/navigation';
import { auth, configured, database, checked } from '@/lib/academy/server';
import { isAdminRole } from '@/lib/academy/team-policy';
import { allRows } from '@/lib/investments/server';
import { dealerStock, type DealerInventoryRow, type DealerPhoto } from '@/lib/investments/dealer-lot';
import { presentedVehicleCatalogue } from '@/data/vehicle-presentation';
import { publicationManifest } from '@/lib/vehicles/publication-registry';
import AccountShell from '@/components/AccountShell';
import DealerLot from '@/components/investments/DealerLot';
import type { Metadata } from 'next';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Mi Dealer | DealerPass',robots:{index:false,follow:false}};
const ROUTE='/mi-cuenta/inversiones/mi-dealer';

export default async function Page() {
 // No automatic membership claims/profile upserts: this is a read-only view.
 // Confirmed auth email plus the existing server-managed profiles.role determine access.
 if(!configured())return <AccountShell title="Mi Dealer"><p role="alert">La conexión con el inventario aún no está configurada.</p></AccountShell>;
 const session=await auth();
 const {data:{user}}=await session.auth.getUser();
 if(!user?.email_confirmed_at)redirect('/ingresar?next='+encodeURIComponent(ROUTE));
 const db=database();
 const profile=checked(await db.from('profiles').select('role').eq('id',user.id).maybeSingle()).data;
 if(!isAdminRole(profile?.role))return <AccountShell title="Área exclusiva de administración."><p>Tu cuenta no tiene acceso al concesionario completo.</p><Link href="/mi-cuenta/inversiones">Ver mis inversiones</Link></AccountShell>;
 let stock;
 try {
   // Never query or serialize costs, ownership, participants, notes, or VINs.
   const [rows,photos]=await Promise.all([
     allRows<DealerInventoryRow>((from,to)=>db.from('investment_vehicles').select('id,title,status,asking_cents,catalogue_slug').order('id').range(from,to).abortSignal(AbortSignal.timeout(8000))),
     allRows<DealerPhoto>((from,to)=>db.from('investment_photos').select('id,vehicle_id').order('created_at').order('id').range(from,to).abortSignal(AbortSignal.timeout(8000)))
   ]);
   stock=dealerStock(rows,presentedVehicleCatalogue,publicationManifest,photos);
 } catch {
   return <AccountShell title="Mi Dealer" team><p role="alert">No se pudo comprobar el inventario. No mostraremos una ocupación de cero ni información desactualizada.</p><Link className="dashboard-cta" href={ROUTE}>Volver a intentar</Link></AccountShell>;
 }
 return <AccountShell title="Mi Dealer" kicker="DEALERPASS / CONTROL DE INVENTARIO" team>
   <p>Tu concesionario virtual. Visualiza el stock disponible, cada espacio y la distancia hasta tu meta.</p>
   <DealerLot {...stock} />
 </AccountShell>;
}
