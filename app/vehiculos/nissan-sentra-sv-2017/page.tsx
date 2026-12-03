import VehicleDetail from '@/components/VehicleDetail';
import { publicVehicleMetadata } from '@/lib/vehicles/publication-server';

const slug = "nissan-sentra-sv-2017";

export async function generateMetadata() {
  return publicVehicleMetadata(slug, "Nissan Sentra SV 2017, plateado y con interior de tela negra. La subasta reportó 180.197 millas; el millaje actual del tablero está por confirmar. Imágenes de presentación con fondo editado. Confirma la condición con fotos actuales.");
}

export default function Page() {
  return <VehicleDetail slug={slug} />;
}
