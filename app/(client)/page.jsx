import ReactDOM from "react-dom";
import dynamic from "next/dynamic";
import Banner from "./components/Home_Components/Banner";

const Servicios = dynamic(
  () => import("./components/Home_Components/Servicios"), 
  { loading: () => <div className="h-[600px] bg-transparent" /> }
);

const Testimonios = dynamic(
  () => import("./components/Home_Components/Testimonios"),
  { loading: () => <div className="h-[400px] bg-transparent" /> }
);

import LazyTestimoniosClientes from "./components/Home_Components/LazyTestimoniosClientes";

const ClientSideComponents = dynamic(
  () => import("./components/ClientSideComponents")
);

export default function Home() {
  ReactDOM.preload("/optimized_images/image-home/celular-1.webp", {
    as: "image",
    media: "(max-width: 767px)",
    fetchPriority: "high",
  });
  ReactDOM.preload("/optimized_images/image-home/pc-1.webp", {
    as: "image",
    media: "(min-width: 768px)",
    fetchPriority: "high",
  });

  return (
    <div
      className="w-full relative min-h-screen text-white bg-gradient-to-br from-[#000118] via-[#410C89] to-[#000118]"
      style={{
        background: "linear-gradient(135deg, #000118 0%, #410C89 50%, #000118 100%)",
        backgroundAttachment: "fixed",
      }}
    >
      <Banner />
      <Servicios />
      <Testimonios />
      <LazyTestimoniosClientes />
      <ClientSideComponents />
    </div>
  );
}