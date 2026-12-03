import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "volvo-xc90-2020";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Volvo XC90 T6 Momentum AWD 2020, negro. La subasta reportó 161.912 millas. La portada es una tarjeta provisional, no una foto del vehículo. Fotos de esta unidad pendientes.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
