import ServicePopup from "../components/DynamicPopup";

export const metadata = {
  title: "DigiMedia - Planificacion Estrategica",
  description:
    "Es el proceso sistemático para definir la dirección de una organización, establecer objetivos y desarrollar estrategias para alcanzarlos.",
  openGraph: {
    title: "DigiMedia - Planificacion Estrategica",
    description:
      "Es el proceso sistemático para definir la dirección de una organización, establecer objetivos y desarrollar estrategias para alcanzarlos.",
    url: "https://digimedia-marketing.com/servicios/planificacion-estrategica/",
    siteName: "DigiMedia - Planificacion Estrategica",
    images: [], // se mantiene vacío por tu preferencia
    locale: "es_PE",
    type: "website",
  },
  alternates: {
    canonical:
      "https://digimedia-marketing.com/servicios/planificacion-estrategica/",
  },
};

export default function PlanEstrategicaLayout({ children }) {
  return (
    <>
      {children}
      <ServicePopup subservicioSlug="planificacion-estrategica" />
    </>
  );
}
