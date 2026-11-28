import PerfilPage from "../../main/page";

export function generateStaticParams() {
  return [{ id: "detalle" }];
}

// Reutiliza la pantalla de perfil; lee el id desde la ruta /dashboard/empleados/[id]
export default function Page() {
  return <PerfilPage />;
}
