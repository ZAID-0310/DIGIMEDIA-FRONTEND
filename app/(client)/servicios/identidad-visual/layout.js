import ServicePopup from "../components/DynamicPopup";

export const metadata = {
  title: "DigiMedia - Identidad Visual",
  description:
    "Es lamanifestación visual de la identidad de una empresa, utilizando elementos como logotipos, colores, tipografías y estilos gráficos para crear una imagen coherente y reconocible.",
  openGraph: {
    title: "DigiMedia - Identidad Visual",
    description:
      "Es lamanifestación visual de la identidad de una empresa, utilizando elementos como logotipos, colores, tipografías y estilos gráficos para crear una imagen coherente y reconocible.",
    url: "https://digimedia-marketing.com/servicios/identidad-visual/",
    siteName: "DigiMedia - Identidad Visual",
    images: [], // se mantiene vacío por tu preferencia
    locale: "es_PE",
    type: "website",
  },
  alternates: {
    canonical: "https://digimedia-marketing.com/servicios/identidad-visual/",
  },
};

export default function IdentVisualLayout({ children }) {
  return (
    <>
      {children}
      <ServicePopup subservicioSlug="identidad-visual" />
    </>
  );
}