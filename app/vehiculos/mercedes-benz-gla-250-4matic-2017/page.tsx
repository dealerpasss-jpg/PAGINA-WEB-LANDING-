import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "mercedes-benz-gla-250-4matic-2017";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Mercedes-Benz GLA 250 4MATIC 2017, gris, con 100.852 millas reportadas. La portada es una tarjeta provisional, no una foto del vehículo. Fotos de esta unidad pendientes.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
