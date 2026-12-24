import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "nissan-rogue-s-2018";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Nissan Rogue S azul oscuro. Explora las fotos de esta unidad y coordina una visita en Tampa.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
