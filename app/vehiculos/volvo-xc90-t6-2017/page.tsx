import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "volvo-xc90-t6-2017";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Volvo XC90 T6 2017. Las fotografías muestran la unidad del inventario. Confirma el millaje actual y la documentación antes de comprar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
