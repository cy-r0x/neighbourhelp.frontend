"use client";

import { I18nProvider } from "@/components/i18n/i18n-provider";
import type { ReactNode } from "react";

export function Providers({ children }: { children: ReactNode }) {
  return <I18nProvider>{children}</I18nProvider>;
}
