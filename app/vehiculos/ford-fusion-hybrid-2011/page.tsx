import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "ford-fusion-hybrid-2011";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Ford Fusion Hybrid 2011 rojo. La portada muestra esta unidad. Millaje y documentación por confirmar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
