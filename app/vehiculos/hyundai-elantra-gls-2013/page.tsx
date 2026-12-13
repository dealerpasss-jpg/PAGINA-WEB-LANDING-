import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "hyundai-elantra-gls-2013";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Hyundai Elantra GLS 2013. Las fotografías muestran la unidad del inventario. Confirma el millaje actual y la documentación antes de comprar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
