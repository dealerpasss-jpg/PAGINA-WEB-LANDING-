import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "kia-optima-lx-2016";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Kia Optima LX 2016 blanco. La portada muestra esta unidad. Millaje y documentación por confirmar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
