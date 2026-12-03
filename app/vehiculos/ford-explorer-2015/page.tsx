import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "ford-explorer-2015";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Ford Explorer 2015 con aproximadamente 135.000 millas reportadas.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
