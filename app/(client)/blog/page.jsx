import { Hero } from "../components/page_components/Hero";
import Enlaces from "./components/Enlaces";
import DeferredFloatingWidgets from "../components/DeferredFloatingWidgets";

export default function Page() {
  return (
    <>
      <Hero
        backgroundImage="/blog/fondo.webp"
        title="BLOGS"
        position="center 40%"
      />
      {/* <Principal></Principal> */}
      {/* Vista principal de blogs */}
      <Enlaces></Enlaces>
      <DeferredFloatingWidgets />
    </>
  );
}
