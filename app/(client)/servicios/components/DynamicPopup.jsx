"use client";

import dynamic from "next/dynamic";

// Mantenemos la importación dinámica limpia con ssr: false aquí dentro
const ServicePopup = dynamic(() => import("@/components/ServicePopup"), {
  ssr: false,
});

// Ahora el componente acepta propiedades dinámicas
export default function DynamicServicePopup(props) {
  return <ServicePopup {...props} />;
}
