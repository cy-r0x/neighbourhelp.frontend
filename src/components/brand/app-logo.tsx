import Image from "next/image";
import { cn } from "@/lib/utils";

type AppLogoProps = {
  className?: string;
  size?: number;
  priority?: boolean;
};

export function AppLogo({
  className,
  size = 32,
  priority = false,
}: AppLogoProps) {
  return (
    <Image
      src="/brand/logo.webp"
      alt="NeighbourHelp"
      width={size}
      height={size}
      priority={priority}
      className={cn("rounded-lg object-cover", className)}
    />
  );
}
