"use client";

import dynamic from "next/dynamic";

const Orb = dynamic(() => import("@/components/Orb"), {
  ssr: false,
});

export function AuthOrbBackground() {
  return (
    <div aria-hidden className="absolute inset-0 overflow-hidden">
      <Orb
        colors={["#8BA0FF", "#FFFFFF", "#5C6FFF"]}
        backgroundColor="transparent"
        hue={0}
        size={1.05}
        glow={0.55}
        bleed={0.2}
        wobble={0.35}
        speed={0.55}
        hoverIntensity={0.2}
        rotateOnHover
        followCursor
        opacity={0.55}
        className="absolute inset-0 h-full w-full"
      />
    </div>
  );
}
