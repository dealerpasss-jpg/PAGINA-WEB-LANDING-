import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "toyota-camry-hybrid-se-2019";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Toyota Camry Hybrid SE blanco. Explora las fotos de esta unidad y coordina una visita en Tampa.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
