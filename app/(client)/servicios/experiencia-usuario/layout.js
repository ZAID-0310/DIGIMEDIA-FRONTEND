import ServicePopup from "../components/DynamicPopup";

export const metadata = {
  title: 'Sub servicio de Experiencia de Usuario y Diseño | Digimedia',
  description:
    'Sub servicio de Experiencia de Usuario y Diseño Digimedia ofrece investigación, prototipado y diseño centrado en el usuario para crear interfaces intuitivas y accesibles. Mejoramos interacción y conversión mediante pruebas UX y guías de estilo coherentes.',
  openGraph: {
    title: 'Sub servicio de Experiencia de Usuario y Diseño | Digimedia',
    description:
      'Sub servicio de Experiencia de Usuario y Diseño Digimedia ofrece investigación, prototipado y diseño centrado en el usuario para crear interfaces intuitivas y accesibles. Mejoramos interacción y conversión mediante pruebas UX y guías de estilo coherentes.',
    url: 'https://digimedia-marketing.com/servicios/experiencia-usuario/',
    siteName: 'Sub servicio de Experiencia de Usuario y Diseño | Digimedia',
    images: [],
    locale: 'es_PE',
    type: 'website',
  },
  alternates: {
    canonical: 'https://digimedia-marketing.com/servicios/experiencia-usuario/',
  },
};

export default function ExperienciaUsuarioLayout({ children }) {
  return (
    <>
      {children}
      <ServicePopup subservicioSlug="experiencia-usuario" />
    </>
  );
}
