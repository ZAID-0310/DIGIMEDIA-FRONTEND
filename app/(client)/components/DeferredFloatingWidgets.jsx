"use client";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const WhatsAppButton = dynamic(() => import("./WhatsAppButton"), {
  ssr: false,
});

const MayaChatbot = dynamic(() => import("./Chatbot"), {
  ssr: false,
});

function useDeferredReady(idleTimeout, fallbackDelay) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (typeof window.requestIdleCallback === "function") {
      const idleId = window.requestIdleCallback(() => setReady(true), {
        timeout: idleTimeout,
      });
      return () => window.cancelIdleCallback(idleId);
    }

    const timeoutId = setTimeout(() => setReady(true), fallbackDelay);
    return () => clearTimeout(timeoutId);
  }, [idleTimeout, fallbackDelay]);

  return ready;
}

function useDeferredReadyOrInteraction(idleTimeout, fallbackDelay) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (ready) return;

    const markReady = () => setReady(true);

    let idleId;
    let timeoutId;
    if (typeof window.requestIdleCallback === "function") {
      idleId = window.requestIdleCallback(markReady, { timeout: idleTimeout });
    } else {
      timeoutId = setTimeout(markReady, fallbackDelay);
    }

    const interactionEvents = ["scroll", "click", "touchstart", "keydown"];
    interactionEvents.forEach((evt) =>
      window.addEventListener(evt, markReady, { once: true, passive: true })
    );

    return () => {
      if (idleId) window.cancelIdleCallback(idleId);
      if (timeoutId) clearTimeout(timeoutId);
      interactionEvents.forEach((evt) =>
        window.removeEventListener(evt, markReady)
      );
    };
  }, [idleTimeout, fallbackDelay, ready]);

  return ready;
}

export default function DeferredFloatingWidgets() {
  const readyWhatsApp = useDeferredReady(800, 800);
  const readyChatbot = useDeferredReadyOrInteraction(3000, 3000);

  return (
    <>
      {readyWhatsApp && <WhatsAppButton />}
      {readyChatbot && <MayaChatbot />}
    </>
  );
}
