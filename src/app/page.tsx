import Link from "next/link";
import { SiteHeader } from "@/components/layout/SiteHeader";

const FEATURES = [
  {
    index: "01",
    title: "One page per profile",
    description:
      "A public, shareable link with your name as the address. No PDFs to attach.",
  },
  {
    index: "02",
    title: "Boxed content",
    description:
      "Experience, projects and skills organized in simple blocks, edited on a single page.",
  },
  {
    index: "03",
    title: "Your color",
    description:
      "An accent color applied only where it matters: action buttons, badges and selection.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Create your account",
    description: "Sign in with email, GitHub or Google. No long forms.",
  },
  {
    step: "02",
    title: "Fill in boxes",
    description:
      "Profile, experience, projects and skills — each section in its own block.",
  },
  {
    step: "03",
    title: "Share the link",
    description:
      "Your CV lives on a public page under your name. Update it whenever you want.",
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-stone-100 dark:bg-stone-950">
      <SiteHeader />

      <section className="border-b border-stone-200 dark:border-stone-800">
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-28">
          <div className="max-w-3xl">
            <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
              Web profiles &amp; CVs
            </p>
            <h1 className="mt-4 font-serif text-5xl leading-[1.1] text-stone-900 dark:text-stone-100 sm:text-6xl">
              Your CV as a page, not a file.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-stone-600 dark:text-stone-400">
              Build an interactive profile with your background, projects and
              skills — edited in boxes, shared via a link.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link
                href="/login"
                className="rounded-md border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
              >
                Create my CV
              </Link>
              <Link
                href="#how-it-works"
                className="rounded-md border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:border-stone-400 hover:text-stone-900 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-300 dark:hover:border-stone-600 dark:hover:text-stone-100"
              >
                See how it works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
        <div className="max-w-lg">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            Why LnkBox
          </p>
          <h2 className="mt-3 font-serif text-3xl text-stone-900 dark:text-stone-100 sm:text-4xl">
            Everything you need to present yourself well.
          </h2>
        </div>
        <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-stone-200 bg-stone-200 dark:border-stone-800 dark:bg-stone-800 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="flex flex-col gap-3 bg-white p-7 dark:bg-stone-900"
            >
              <span className="font-mono text-[11px] text-stone-400 dark:text-stone-500">
                {feature.index}
              </span>
              <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                {feature.title}
              </h3>
              <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      <section
        id="how-it-works"
        className="border-t border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-900"
      >
        <div className="mx-auto w-full max-w-5xl px-6 py-20 sm:py-24">
          <p className="font-mono text-xs uppercase tracking-widest text-stone-500 dark:text-stone-400">
            How it works
          </p>
          <h2 className="mt-3 max-w-lg font-serif text-3xl text-stone-900 dark:text-stone-100 sm:text-4xl">
            Three steps to your link.
          </h2>
          <div className="mt-10 grid gap-px overflow-hidden rounded-md border border-stone-200 bg-stone-200 dark:border-stone-800 dark:bg-stone-800 sm:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.step} className="flex flex-col gap-3 bg-white p-7 dark:bg-stone-900">
                <span className="font-mono text-xs text-stone-400 dark:text-stone-500">
                  {step.step}
                </span>
                <h3 className="font-serif text-xl text-stone-900 dark:text-stone-100">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-stone-200 bg-stone-50 dark:border-stone-800 dark:bg-stone-900">
        <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-6 px-6 py-20 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-3xl text-stone-900 dark:text-stone-100">
              Ready to create yours?
            </h2>
            <p className="mt-2 text-sm text-stone-600 dark:text-stone-400">
              It takes less than five minutes.
            </p>
          </div>
          <Link
            href="/login"
            className="rounded-md border border-stone-900 bg-stone-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-stone-700 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-100 dark:hover:bg-stone-700"
          >
            Create my CV
          </Link>
        </div>
      </section>
    </main>
  );
}
