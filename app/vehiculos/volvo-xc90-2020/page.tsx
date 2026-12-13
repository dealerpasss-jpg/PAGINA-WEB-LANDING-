import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "volvo-xc90-2020";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Volvo XC90 Momentum 2020. La portada es una foto de referencia de otro ejemplar; fotos de la unidad pendientes.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
