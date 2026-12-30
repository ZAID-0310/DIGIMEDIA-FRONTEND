import { useEffect, useState } from "react";
import { io } from "socket.io-client";
import { whatsappApi } from "./fetchApiWhatsApp"; /// Consulta el estado de WhatsApp por API como respaldo del socket

export const useWhatsAppSocket = (token) => {
  const [data, setData] = useState({
    isConnected: false,
    qrData: null,
    connectionState: {},
    loading: true,
  });

  useEffect(() => {
    if (!token) {
      setData((prev) => ({ ...prev, loading: false })); // Apaga la carga primero
      return; // Luego cancela
    }

    const socketUrl =
      process.env.NODE_ENV === "production"
        ? (process.env.NEXT_PUBLIC_SOCKET_URL_PROD || process.env.NEXT_PUBLIC_API_URL_WHATSAPP_PROD)
        : (process.env.NEXT_PUBLIC_SOCKET_URL_DEV || process.env.NEXT_PUBLIC_API_URL_WHATSAPP_DEV || "http://localhost:5111");

    const socket = io(socketUrl, {
      auth: { token },
      transports: ["websocket", "polling"],
    });

    let cancelled = false; /// Evita actualizar estado después de desmontar el componente

    const applyStatus = (update) => { /// Actualiza el estado y datos del QR recibido
      if (cancelled) return;

      setData({
        isConnected: update.isConnected,
        qrData: update.qrData,
        connectionState: update.connectionState || {},
        loading: false,
      });
    };

    const refreshStatus = async () => { /// Consulta el estado actual para detectar cambios del QR
      try {
        const update = await whatsappApi.getQrStatus();
        if (update?.success !== false) applyStatus(update);
      } catch (error) {
        console.error("Error consultando el estado de WhatsApp:", error);
      }
    };

    socket.on("qr-status-update", (update) => { /// Procesa también las actualizaciones emitidas por el socket
      applyStatus(update);
    });

    refreshStatus(); /// Obtiene el estado inmediatamente al conectar
    const statusInterval = setInterval(refreshStatus, 2000); /// Sondea periódicamente por si el socket no entrega el QR

    return () => { /// Limpia el sondeo y desconecta el socket al salir
      cancelled = true;
      clearInterval(statusInterval);
      socket.disconnect();
    };
  }, [token]);

  return data;
};
