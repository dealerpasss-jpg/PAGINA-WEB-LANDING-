import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "kia-optima-ex-2014";
export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Kia Optima EX 2014 gris. Fotografías de esta unidad; disponibilidad pendiente.");
}
export default function Page() {
  return <VehicleDetail slug={slug} />;
}
