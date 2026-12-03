import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "ford-edge-sel-awd-2017";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Ford Edge SEL AWD 2017, azul con interior oscuro y tracción integral. El tablero mostraba 85.717 millas el 2 de diciembre de 2026. Imágenes de presentación con fondo editado. Confirma la condición con fotos actuales.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
