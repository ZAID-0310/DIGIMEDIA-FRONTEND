"use client";

import url from "@/api/url";
import axios from "axios";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Turnstile } from "@marsidev/react-turnstile";
import { fireSwal } from "@/lib/swal";
import { User, Phone, Mail } from "lucide-react";

/*
const API_URL =
  process.env.NEXT_PUBLIC_API_URL_PROD ||
  process.env.NEXT_PUBLIC_API_URL_DEV ||
  url;
*/

const API_URL =url

const getBg = (config) => {
  if (
    config.service_color_2 &&
    config.service_color_2 !== config.service_color
  ) {
    return `linear-gradient(${config.gradient_direction || "to bottom right"}, ${config.service_color}, ${config.service_color_2})`;
  }
  return config.service_color || "#ffffff";
};

const InputField = ({
  icon: Icon,
  type,
  name,
  placeholder,
  value,
  onChange,
  required,
  maxLength,
}) => (
  <div className="relative w-full">
    <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-600" />
    <input
      type={type}
      name={name}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      required={required}
      maxLength={maxLength}
      toolparamdescription={name === "nombre" ? "Nombre del usuario" : name === "telefono" ? "Número de teléfono (9 dígitos)" : "Correo electrónico"}
      className="w-full rounded-full pl-9 pr-3 py-1.5 text-xs text-black border border-gray-400 bg-white/90 focus:outline-none focus:ring-2 focus:ring-violet-400 focus:border-transparent placeholder-gray-600 shadow-sm"
    />
  </div>
);

const SubmitButton = ({ config, sending, captcha }) => (
  <>
  <Turnstile
    ref={captcha.ref}
    siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
    onSuccess={captcha.onToken}
    onExpire={() => captcha.onToken(null)}
    onError={() => captcha.onToken(null)}
    options={{ appearance: "interaction-only" }}
  />
  <button
    type="submit"
    disabled={sending}
    className="w-3/4 mx-auto block rounded-full font-bold py-2 text-white transition-all uppercase tracking-wide text-xs shadow-md hover:opacity-90 disabled:opacity-50 mt-4"
    style={{ backgroundColor: config.button_color || "#7029E3" }}
  >
    {sending ? (
      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto" />
    ) : (
      config.button_text || "ENVIAR"
    )}
  </button>
  </>
);

function FormContent({
  formData,
  handleChange,
  handleSubmit,
  config,
  sending,
  captcha,
}) {
  return (
    <form onSubmit={handleSubmit} className="w-full max-w-[270px] space-y-2.5" toolname="submit_service_popup" tooldescription="Envía información de contacto a través del popup de servicio">
      <InputField
        icon={User}
        type="text"
        name="nombre"
        placeholder="Nombre"
        value={formData.nombre}
        onChange={handleChange}
        required
      />

      <InputField
        icon={Phone}
        type="tel"
        name="telefono"
        placeholder="Teléfono"
        value={formData.telefono}
        onChange={handleChange}
        required
        maxLength={9}
      />

      <InputField
        icon={Mail}
        type="email"
        name="correo"
        placeholder="Correo"
        value={formData.correo}
        onChange={handleChange}
        required
      />

      <SubmitButton config={config} sending={sending} captcha={captcha} />
    </form>
  );
}

export default function ServicePopup({
  idServicio,
  idSubservicio = null,
  subservicioSlug = null,
  tiempoGlobal = null,
  buttonId = null,
}) {
  const [open, setOpen] = useState(false);
  const [config, setConfig] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [captchaToken, setCaptchaToken] = useState(null);
  const captchaRef = useRef(null);
  const captcha = { ref: captchaRef, onToken: setCaptchaToken };
  const [isMobile, setIsMobile] = useState(false);
  const [formData, setFormData] = useState({
    nombre: "",
    telefono: "",
    correo: "",
  });

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  useEffect(() => {
    const fetchConfig = async () => {
      try {
        let response;
        if (subservicioSlug) {
          response = await axios.get(
            `${API_URL}/api/public/popup-configs/subservicio/slug/${subservicioSlug}`,
          );
        } else if (idSubservicio) {
          response = await axios.get(
            `${API_URL}/api/public/popup-configs/subservicio/${idSubservicio}`,
          );
        } else if (idServicio) {
          response = await axios.get(
            `${API_URL}/api/public/popup-configs/servicio/${idServicio}`,
          );
        } else {
          console.error("Debe proporcionar idServicio, idSubservicio o subservicioSlug");
          setLoading(false);
          return;
        }
        if (response.data.success) {
          setConfig(response.data.data);
        } else {
          console.error("No se encontró configuración");
        }
      } catch (error) {
        console.error("Error cargando pop-up:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchConfig();
  }, [idServicio, idSubservicio, subservicioSlug]);

  useEffect(() => {
    if (!config) return;
    if (config.trigger_type === "time") {
      const timerDelay =
        tiempoGlobal !== null
          ? tiempoGlobal
          : (config.trigger_time || 5) * 1000;
      const timer = setTimeout(() => setOpen(true), timerDelay);
      return () => clearTimeout(timer);
    }
    if (config.trigger_type === "click") {
      const triggerId = subservicioSlug || idSubservicio || idServicio;
      const triggerElementId = buttonId || `popup-trigger-${triggerId}`;
      const handleClick = () => setOpen(true);
      const element = document.getElementById(triggerElementId);
      if (element) {
        element.addEventListener("click", handleClick);
        return () => element.removeEventListener("click", handleClick);
      } else {
        console.warn(`Elemento con ID "${triggerElementId}" no encontrado`);
      }
    }
  }, [config, tiempoGlobal, buttonId, idServicio, idSubservicio, subservicioSlug]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === "telefono") {
      const onlyNumbers = value.replace(/\D/g, "");
      if (onlyNumbers.length <= 9)
        setFormData((prev) => ({ ...prev, [name]: onlyNumbers }));
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.telefono.length !== 9) {
      fireSwal({
        title: "Error",
        text: "El número de teléfono debe tener 9 dígitos",
        icon: "error",
        confirmButtonText: "OK",
      });
      return;
    }
    if (!captchaToken) {
      fireSwal({
        title: "Verificando",
        text: "Espera un momento a que termine la verificación de seguridad e inténtalo de nuevo",
        icon: "info",
        confirmButtonText: "OK",
      });
      return;
    }
    setSending(true);
    try {
      const payload = {
        captcha_token: captchaToken,
        nombre: formData.nombre,
        telefono: formData.telefono,
        correo: formData.correo,
        id_servicio:
          config?.id_servicio ||
          config?.subservicio?.id_servicio ||
          idServicio ||
          idSubservicio?.toString(),
        ...(idSubservicio ? { id_subservicio: idSubservicio } : {}),
      };
      const response = await axios.post(`${API_URL}/api/modales`, payload);
      if (response.status === 201) {
        fireSwal({
          title: "¡Mensaje enviado!",
          text: "Nos pondremos en contacto contigo pronto.",
          icon: "success",
          confirmButtonText: "OK",
        });
        setOpen(false);
        setFormData({ nombre: "", telefono: "", correo: "" });
      }
    } catch (error) {
      const data = error.response?.data;
      const detalle = data?.errors
        ? Object.values(data.errors).flat()[0]
        : error.response?.status === 429
          ? "Demasiados intentos, espera un minuto"
          : null;
      fireSwal({
        title: "Error",
        text: detalle || "Ocurrió un error al enviar tu mensaje",
        icon: "error",
        confirmButtonText: "OK",
      });
    } finally {
      setSending(false);
      captchaRef.current?.reset();
      setCaptchaToken(null);
    }
  };

  const handleClose = (e) => {
    if (e) e.stopPropagation();
    setOpen(false);
  };

  if (loading || !config) return null;
  if (!open) return null;

  const isSplitLayout = config.layout === "split";
  const isLeftImageLayout = config.layout === "left-image" || isSplitLayout;
  const leftImg = config.left_image_url;
  const rightImg = config.right_image_url;
  const bothImages = isSplitLayout && !!(leftImg && rightImg);

  // ==========================================
  // VERSIÓN DESKTOP
  // ==========================================
  if (!isMobile) {
    return (
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/60 flex items-center justify-center z-[9999] p-4 backdrop-blur-sm"
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className="relative rounded-3xl overflow-hidden w-[680px] h-[440px] shadow-2xl flex flex-row"
          style={{ background: getBg(config) }}
        >
          <button
            onClick={() => setOpen(false)}
            className="absolute top-4 right-4 z-20 text-gray-500 bg-white/50 rounded-full w-8 h-8 flex items-center justify-center text-sm hover:bg-white/80 transition shadow-sm"
          >
            ✕
          </button>

          {bothImages ? (
            <>
              {/* Imagen izquierda — 43% */}
              <div className="relative w-[43%] h-full flex-shrink-0">
                <Image src={leftImg} alt={config.left_alt || "Pop-up izquierda"} fill className="object-cover" style={{ opacity: (config.left_opacity || 100) / 100 }} unoptimized />
                {config.show_logo && <img loading="eager" src="/servicios/digimedia-logo-modal.webp" alt="Digimedia Marketing" className="absolute top-5 left-5 w-14 z-10 drop-shadow-md" />}
                {config.left_text && <p className="absolute bottom-8 right-5 text-white text-right font-bold text-xl z-10 max-w-[85%] drop-shadow-lg leading-tight">{config.left_text}</p>}
              </div>
              {/* Imagen derecha — 57% con formulario */}
              <div className="relative flex-1 h-full">
                <Image src={rightImg} alt={config.right_alt || "Pop-up derecha"} fill className="object-cover object-left-top" style={{ opacity: (config.right_opacity || 100) / 100 }} unoptimized />
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-end pb-12">
                  <FormContent formData={formData} handleChange={handleChange} handleSubmit={handleSubmit} config={config} sending={sending} captcha={captcha} />
                </div>
              </div>
            </>
          ) : isLeftImageLayout ? (
            <>
              {/* Imagen izquierda — solo si existe */}
              {leftImg && (
                <div className="relative w-[45%] h-full flex-shrink-0">
                  <Image src={leftImg} alt={config.left_alt || "Pop-up izquierda"} fill className="object-cover" style={{ opacity: (config.left_opacity || 100) / 100 }} unoptimized />
{config.show_logo && <img loading="eager" src="/servicios/digimedia-logo-modal.webp" alt="Digimedia Marketing" className="absolute top-5 left-5 w-14 z-10 drop-shadow-md" />}
                  {config.left_text && <p className="absolute bottom-8 right-5 text-white text-right font-bold text-xl z-10 max-w-[85%] drop-shadow-lg leading-tight">{config.left_text}</p>}
                </div>
              )}

              {/* Panel derecho: imagen de fondo (solo en su panel) + formulario */}
              <div className="flex-1 relative h-full">
                {rightImg && (
                  <div className="absolute inset-0 z-0">
                    <img src={rightImg} alt={config.right_alt || "Fondo"} className="w-full h-full object-cover object-top" style={{ opacity: (config.right_opacity || 100) / 100 }} />
                  </div>
                )}
                <div className={`h-full flex flex-col items-center px-8 ${leftImg ? "justify-end pb-12" : "justify-center"} relative z-10`}>
                  <FormContent formData={formData} handleChange={handleChange} handleSubmit={handleSubmit} config={config} sending={sending} captcha={captcha} />
                </div>
              </div>
            </>
          ) : (
            <>
              {/* Fondo completo — la imagen que exista ocupa todo */}
              {leftImg && (
                <div className="absolute inset-0 z-0">
                  <img src={leftImg} alt={config.left_alt || "Fondo"} className="w-full h-full object-cover" style={{ opacity: (config.left_opacity || 100) / 100 }} />
                </div>
              )}
              {rightImg && !leftImg && (
                <div className="absolute inset-0 z-0">
                  <img src={rightImg} alt={config.right_alt || "Fondo"} className="w-full h-full object-cover" style={{ opacity: (config.right_opacity || 100) / 100 }} />
                </div>
              )}

              {/* Formulario */}
              <div className="flex-1 px-8 flex flex-col items-center justify-center z-10">
                <FormContent formData={formData} handleChange={handleChange} handleSubmit={handleSubmit} config={config} sending={sending} captcha={captcha} />
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ==========================================
  // VERSIÓN MOBILE
  // ==========================================
  return (
    <div
      onClick={handleClose}
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative rounded-2xl overflow-hidden w-full max-w-sm min-h-[420px] shadow-2xl flex flex-col"
        style={{ background: getBg(config) }}
      >
        <button
          onClick={handleClose}
          className="absolute top-3 right-3 z-20 text-white bg-black/50 rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-black/70 transition"
        >
          ✕
        </button>

        {config.mobile_image_url && (
          <div className="absolute inset-0 z-0">
            <Image
              src={config.mobile_image_url}
              alt={config.mobile_alt || "Pop-up mobile"}
              fill
              className="object-cover"
              style={{ opacity: (config.mobile_opacity || 100) / 100 }}
              unoptimized
            />
          </div>
        )}

        <div className="px-5 pt-8 pb-5 mt-auto relative z-10">
          <form onSubmit={handleSubmit} className="space-y-2.5" toolname="submit_service_popup" tooldescription="Envía información de contacto a través del popup de servicio">
            <InputField
              icon={User}
              type="text"
              name="nombre"
              placeholder="Nombre"
              value={formData.nombre}
              onChange={handleChange}
              required
            />
            <InputField
              icon={Phone}
              type="tel"
              name="telefono"
              placeholder="Teléfono"
              value={formData.telefono}
              onChange={handleChange}
              required
              maxLength={9}
            />
            <InputField
              icon={Mail}
              type="email"
              name="correo"
              placeholder="Correo electrónico"
              value={formData.correo}
              onChange={handleChange}
              required
            />
            <SubmitButton config={config} sending={sending} captcha={captcha} />
          </form>
        </div>
      </div>
    </div>
  );
}
