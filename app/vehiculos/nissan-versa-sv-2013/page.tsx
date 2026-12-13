import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "nissan-versa-sv-2013";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Nissan Versa SV 2013. Las fotografías muestran la unidad del inventario. Confirma el millaje actual y la documentación antes de comprar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
