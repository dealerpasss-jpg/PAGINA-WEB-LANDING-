import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "hyundai-elantra-gls-2013";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Hyundai Elantra GLS 2013 plateado. La foto lateral muestra esta unidad. Millaje, estado mecánico y documentación por confirmar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
