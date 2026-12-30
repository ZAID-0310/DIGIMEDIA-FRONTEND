"use client";

import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { Turnstile } from "@marsidev/react-turnstile";
import { getCookie } from "cookies-next";
import url from "../../../../api/url";

const VACIO = { nombre: "", telefono: "", correo: "", id_servicio: "" };

export default function CrearModal({ onClose, onCreated }) {
  const [form, setForm] = useState(VACIO);
  const [servicios, setServicios] = useState([]);
  const [captchaToken, setCaptchaToken] = useState(null);
  const [sending, setSending] = useState(false);
  const captchaRef = useRef(null);

  useEffect(() => {
    axios
      .get(`${url}/api/servicios`, {
        headers: { Authorization: `Bearer ${getCookie("token")}` },
      })
      .then((res) => setServicios(res.data?.data || []))
      .catch(() => {});
  }, []);

  const change = (e) => {
    const { name, value } = e.target;
    if (name === "telefono") {
      const digits = value.replace(/\D/g, "");
      if (digits.length <= 9) setForm((f) => ({ ...f, telefono: digits }));
      return;
    }
    setForm((f) => ({ ...f, [name]: value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!captchaToken) {
      Swal.fire("Verificando", "Espera a que termine la verificación de seguridad e inténtalo de nuevo", "info");
      return;
    }
    setSending(true);
    try {
      await axios.post(`${url}/api/modales`, {
        ...form,
        id_servicio: Number(form.id_servicio),
        captcha_token: captchaToken,
      });
      await Swal.fire("Modal creado", "Se programaron los 3 correos y 3 WhatsApp del seguimiento.", "success");
      onCreated();
      onClose();
    } catch (error) {
      const data = error.response?.data;
      const detalle = data?.errors
        ? Object.values(data.errors).flat()[0]
        : error.response?.status === 429
          ? "Demasiados intentos, espera un minuto"
          : "No se pudo crear el modal";
      Swal.fire("Error", detalle, "error");
      captchaRef.current?.reset();
      setCaptchaToken(null);
    } finally {
      setSending(false);
    }
  };

  const input =
    "w-full px-3 py-2 rounded-lg border border-gray-200 focus:outline-none focus:ring-2 focus:ring-[#8c52ff] dark:bg-gray-700 dark:border-gray-600 dark:text-white";

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={submit}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md space-y-3 rounded-xl bg-white p-6 shadow-xl dark:bg-gray-800 dark:text-white"
      >
        <h2 className="text-xl font-bold">Crear modal</h2>
        <p className="text-sm text-gray-500 dark:text-gray-300">
          Al crearlo se enviarán los 3 correos y 3 WhatsApp de seguimiento al cliente.
        </p>
        <input className={input} name="nombre" placeholder="Nombre" maxLength={100} value={form.nombre} onChange={change} required />
        <input className={input} name="telefono" type="tel" placeholder="Teléfono (9 dígitos, empieza con 9)" value={form.telefono} onChange={change} pattern="9[0-9]{8}" required />
        <input className={input} name="correo" type="email" placeholder="Correo electrónico" maxLength={200} value={form.correo} onChange={change} required />
        <select className={input} name="id_servicio" value={form.id_servicio} onChange={change} required>
          <option value="">Selecciona un servicio</option>
          {servicios.map((s) => (
            <option key={s.id_servicio} value={s.id_servicio}>
              {s.nombre}
            </option>
          ))}
        </select>
        <Turnstile
          ref={captchaRef}
          siteKey={process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY}
          onSuccess={setCaptchaToken}
          onExpire={() => setCaptchaToken(null)}
          onError={() => setCaptchaToken(null)}
          options={{ appearance: "interaction-only" }}
        />
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="rounded-lg border px-4 py-2 dark:border-gray-600 text-white bg-red-500 hover:bg-red-600">
            Cancelar
          </button>
          <button type="submit" disabled={sending} className="rounded-lg bg-[#8c52ff] px-4 py-2 text-white disabled:opacity-60">
            {sending ? "Creando..." : "Crear"}
          </button>
        </div>
      </form>
    </div>
  );
}
