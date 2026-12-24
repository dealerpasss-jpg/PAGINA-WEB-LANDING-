import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "kia-forte-lxs-2019";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Kia Forte LXS azul con transmisión automática. Explora las fotos de esta unidad y coordina una visita en Tampa.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
