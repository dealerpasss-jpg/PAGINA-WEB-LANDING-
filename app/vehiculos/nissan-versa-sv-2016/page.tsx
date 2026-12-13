import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "nissan-versa-sv-2016";
export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Nissan Versa SV 2016. Fotos reales pendientes.");
}
export default function Page() {
  return <VehicleDetail slug={slug} />;
}
