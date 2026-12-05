import Image from "next/image";
import { cn } from "@/lib/utils";

type AppLogoProps = {
  className?: string;
  size?: number;
  priority?: boolean;
  /** Transparent corners for dark surfaces. */
  clear?: boolean;
};

export function AppLogo({
  className,
  size = 32,
  priority = false,
  clear = false,
}: AppLogoProps) {
  return (
    <Image
      src={clear ? "/brand/logo-clear.png" : "/brand/logo.webp"}
      alt="NeighbourHelp"
      width={size}
      height={size}
      priority={priority}
      unoptimized={clear}
      className={cn(
        clear ? "rounded-none object-contain" : "rounded-lg object-contain",
        className,
      )}
    />
  );
}
