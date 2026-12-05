"use client";

import dynamic from "next/dynamic";

const Iridescence = dynamic(() => import("@/components/Iridescence"), {
  ssr: false,
});

export function AuthIridescenceBackground() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <Iridescence
        color="#3b82f6"
        speed={1}
        amplitude={0.1}
        mouseReact
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
