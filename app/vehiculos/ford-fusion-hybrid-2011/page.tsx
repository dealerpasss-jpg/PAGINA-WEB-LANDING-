import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "ford-fusion-hybrid-2011";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Ford Fusion Hybrid 2011. Las fotografías muestran la unidad del inventario. Confirma el millaje actual y la documentación antes de comprar.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
