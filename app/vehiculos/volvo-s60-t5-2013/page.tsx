import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "volvo-s60-t5-2013";
export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Volvo S60 T5 2013. Fotos reales pendientes.");
}
export default function Page() {
  return <VehicleDetail slug={slug} />;
}
