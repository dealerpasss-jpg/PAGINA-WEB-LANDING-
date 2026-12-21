import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "toyota-prius-iv-2010";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Toyota Prius IV híbrido blanco. Explora las fotos de esta unidad y coordina una visita en Tampa.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
