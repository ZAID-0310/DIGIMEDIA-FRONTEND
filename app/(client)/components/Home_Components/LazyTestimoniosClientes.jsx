"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const TestimoniosClientes = dynamic(() => import("./TestimoniosClientes"), {
  ssr: false,
  loading: () => <div className="h-[600px] bg-transparent" />,
});

export default function LazyTestimoniosClientes() {
  const sentinelRef = useRef(null);
  const [nearViewport, setNearViewport] = useState(false);

  useEffect(() => {
    if (nearViewport) return;
    const el = sentinelRef.current;
    if (!el) return;

    if (typeof IntersectionObserver === "undefined") {
      setNearViewport(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNearViewport(true);
        }
      },
      { rootMargin: "500px 0px" },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [nearViewport]);

  if (!nearViewport) {
    return <div ref={sentinelRef} className="min-h-[600px] bg-transparent" />;
  }

  return <TestimoniosClientes />;
}
