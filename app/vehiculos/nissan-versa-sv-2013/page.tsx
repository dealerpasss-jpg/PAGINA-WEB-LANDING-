import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "nissan-versa-sv-2013";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Nissan Versa SV 2013 plateado. La portada muestra esta unidad. Millaje y documentación por confirmar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
