import { SiteHeader } from "@/components/layout/SiteHeader";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />
      <div className="mx-auto grid w-full max-w-5xl gap-12 px-6 py-16 sm:py-24 lg:grid-cols-[minmax(0,1fr)_24rem] lg:items-start">
        <div className="max-w-md">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            Your account
          </p>
          <h1 className="mt-3 font-serif text-4xl leading-tight text-stone-900 dark:text-stone-100 sm:text-5xl">
            Your CV, always at hand.
          </h1>
          <p className="mt-4 text-stone-600 dark:text-stone-400">
            Sign in with email, GitHub or Google to edit your profile and share
            your public page.
          </p>
        </div>
        <LoginForm />
      </div>
    </main>
  );
}
