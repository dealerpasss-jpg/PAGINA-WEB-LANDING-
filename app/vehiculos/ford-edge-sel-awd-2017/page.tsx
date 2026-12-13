import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "ford-edge-sel-awd-2017";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Ford Edge SEL AWD 2017 azul. El tablero mostraba 85.717 millas el 2 de diciembre. La galería muestra esta unidad.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
