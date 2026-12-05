import { AuthShell } from "@/components/auth/auth-shell";
import { RegisterForm } from "@/components/auth/register-form";
import Link from "next/link";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Join NeighbourHelp"
      subtitle="Create an account with your area so nearby neighbours can reach you."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="cursor-pointer font-semibold text-primary transition-colors hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthShell>
  );
}
