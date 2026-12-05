import { AuthCardShell } from "@/components/auth/auth-card-shell";
import { LoginForm } from "@/components/auth/login-form";

export default function LoginPage() {
  return (
    <AuthCardShell
      title="Welcome Back"
      subtitle="Sign in to continue helping — or getting help — in your neighbourhood."
      panelTitle="Your local help network is ready."
      panelSubtitle="See nearby requests, offer a hand, and keep conversations private until you decide otherwise."
      footerPrompt="Don't have an account?"
      footerHref="/register"
      footerLabel="Register."
    >
      <LoginForm />
    </AuthCardShell>
  );
}
