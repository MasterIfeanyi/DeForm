"use client"

import Button from '@/components/ui/Button';
import Link from 'next/link';
import Navbar from '../_components/Navbar';
import { useTranslation } from "@/hooks/useTranslation"

export default function LandingPage() {

  const { t } = useTranslation()

  return (
    <div className="min-h-screen bg-linear-to-b from-blue-50 to-white">
      {/* Navigation */}
      <Navbar />

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-6 pb-16 pt-16 text-center sm:pt-24">
        <h1 className="mb-6 text-4xl font-bold tracking-tight text-gray-900 sm:text-6xl">
          {t("auth.landing.hero.title")}<br />
          <span className="text-blue-600">{t("landing.hero.titleHighlight")}</span>
        </h1>
        <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
          {t("auth.landing.hero.description")}
        </p>
        <div className="flex gap-4 justify-center">
          <Link href="/builder">
            <Button variant="primary" size="large">
              {t("auth.landing.hero.ctaPrimary")}
            </Button>
          </Link>
          <Link href="#features">
            <Button variant="outline" size="large">
              {t("auth.landing.hero.ctaSecondary")}
            </Button>
          </Link>
        </div>
      </section>

      <section id="features" className="border-y border-blue-100 bg-white/80 px-6 py-16 scroll-mt-20">
        <div className="mx-auto grid max-w-6xl gap-5 md:grid-cols-3">
          {[
            ['01', 'Build by dragging', 'Add the fields you need, then reorder them on the canvas.'],
            ['02', 'Preview as you edit', 'See the form update while you refine labels, options, and required fields.'],
            ['03', 'Publish and collect', 'Share a public link, review responses, and export them as CSV.'],
          ].map(([number, title, description]) => (
            <article key={number} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <p className="mb-4 text-sm font-semibold text-blue-600">{number}</p>
              <h2 className="mb-2 text-lg font-semibold text-slate-900">{title}</h2>
              <p className="text-sm leading-6 text-slate-600">{description}</p>
            </article>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-6 text-center text-gray-600">
          <p>{t("auth.landing.footer.copyright")}</p>
        </div>
      </footer>
    </div>
  );
}

