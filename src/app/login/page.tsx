"use client";

import { AuthCardShell } from "@/components/auth/auth-card-shell";
import { LoginForm } from "@/components/auth/login-form";
import { LanguageToggle } from "@/components/i18n/language-toggle";
import { useT } from "@/components/i18n/i18n-provider";

export default function LoginPage() {
  const t = useT();

  return (
    <div className="relative">
      <div className="absolute top-4 right-4 z-20 sm:top-6 sm:right-6">
        <LanguageToggle />
      </div>
      <AuthCardShell
        title={t("auth.welcomeBack")}
        subtitle=""
        panelTitle={t("auth.loginPanelTitle")}
        panelSubtitle={t("auth.loginPanelSubtitle")}
        footerPrompt={t("auth.noAccountPrompt")}
        footerHref="/register"
        footerLabel={t("auth.registerLink")}
      >
        <LoginForm />
      </AuthCardShell>
    </div>
  );
}
