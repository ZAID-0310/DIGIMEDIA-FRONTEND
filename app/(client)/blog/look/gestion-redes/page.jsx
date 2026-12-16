import React from 'react'
import Header from '../components/Header'
import Footer from '../components/Footer'
import Body3 from '../components/Body3'
import DeferredFloatingWidgets from "../../../components/DeferredFloatingWidgets";

export default function Page() {
    return (
        <div>
            <Header url_image={"/blog/blog-13.webp"} 
            tituloPrincipal="Gestion de redes sociales"
            tituloSecundario='Experimenta el contenido con las redes sociales'
            descripcion='Explora las tendencias emergentes en las redes sociales, con las nuevas aplicaciones y contenidos'/>
            
            <div className="container mx-auto px-4 py-12 relative bg-gradient-to-r text-black min-h-screen w-full">
                <div className="hidden lg:block w-20 xl:w-24 2xl:w-32 bg-gradient-to-b from-red-700 via-sky to-blue-800 fixed left-0 top-0 h-full -z-10"></div>

      <div className="relative min-h-screen w-full overflow-hidden bg-[linear-gradient(135deg,_#000118_0%,_#410C89_50%,_#000118_100%)] text-white">
        <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-6 md:py-14 lg:px-8">
          <Body3 />

                <Footer 
                url_image1={"/blog/blog-14.webp"} 
                url_image2={"/blog/blog-15.webp"} 
                url_image3={"/blog/blog-16.webp"} 
                descripcion={"Al comprender las tendencias, el comportamiento del consumidor y las mejores prácticas de cada plataforma, podemos ayudarte a posicionar tu marca de manera efectiva. Invertir en una gestión profesional de redes sociales es esencial para mantener una presencia digital activa, relevante y rentable."}
                />

            </div>
            
            {/* Botones flotantes WhatsApp y Chatbot */}
            <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3">
              <DeferredFloatingWidgets />
            </div>
        </div>
        
      </div>
    </div>
  );
}
