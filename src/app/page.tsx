import { HomeGate } from "@/components/home/home-gate";
import { LanguageToggleFloating } from "@/components/i18n/language-toggle";
import { LandingFinalCta } from "@/components/landing/final-cta";
import { LandingHero } from "@/components/landing/hero";
import { LandingHowItWorks } from "@/components/landing/how-it-works";
import { LandingFooter } from "@/components/landing/site-footer";
import { LandingTrust } from "@/components/landing/trust";

export default function Home() {
  return (
    <HomeGate
      landing={
        <div className="landing-shell min-h-svh">
          <LanguageToggleFloating />
          <LandingHero />
          <LandingHowItWorks />
          <LandingTrust />
          <LandingFinalCta />
          <LandingFooter />
        </div>
      }
    />
  );
}
