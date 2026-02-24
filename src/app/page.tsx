import Link from "next/link";
import {
  Thermometer,
  Shield,
  Zap,
  BarChart3,
  Wifi,
  Globe,
  ArrowRight,
  CheckCircle2,
  Star,
} from "lucide-react";

const STATS = [
  { value: "2.4M+", label: "Capteurs déployés" },
  { value: "99.97%", label: "Uptime garanti" },
  { value: "148", label: "Pays couverts" },
  { value: "<50ms", label: "Latence moyenne" },
];

const FEATURES = [
  {
    icon: Thermometer,
    title: "Précision industrielle",
    desc: "Capteurs calibrés à ±0.01°C avec certification ISO 17025. Chaque mesure est tracée et vérifiable.",
    gradient: "from-orange-500 to-rose-500",
  },
  {
    icon: Shield,
    title: "Sécurité militaire",
    desc: "Chiffrement AES-256 de bout en bout. Vos données ne quittent jamais votre infrastructure souveraine.",
    gradient: "from-blue-500 to-cyan-500",
  },
  {
    icon: Zap,
    title: "Temps réel absolu",
    desc: "Streaming WebSocket avec rafraîchissement à 3 secondes. Alertes push en moins de 200ms.",
    gradient: "from-yellow-500 to-orange-500",
  },
  {
    icon: BarChart3,
    title: "Analytics prédictif",
    desc: "IA embarquée qui anticipe les dérives thermiques 48h à l'avance grâce au machine learning.",
    gradient: "from-purple-500 to-pink-500",
  },
  {
    icon: Wifi,
    title: "Connectivité universelle",
    desc: "Compatible WiFi, LoRa, Zigbee, Matter et Thread. Mesh auto-réparant sur 500m de portée.",
    gradient: "from-emerald-500 to-teal-500",
  },
  {
    icon: Globe,
    title: "Multi-sites illimité",
    desc: "Gérez des milliers de bâtiments depuis un seul dashboard. API GraphQL ouverte et documentée.",
    gradient: "from-indigo-500 to-purple-500",
  },
];

const TESTIMONIALS = [
  {
    name: "Marie-Claire Fontaine",
    role: "Directrice Infrastructure, Nestlé Suisse",
    quote:
      "SensorHub a réduit nos coûts énergétiques de 34% sur 200 sites de production. Le ROI a été atteint en 3 mois.",
    avatar: "MF",
  },
  {
    name: "Dr. Hans Müller",
    role: "CTO, CERN — Département Cryogénie",
    quote:
      "La précision des capteurs SensorHub est la seule qui satisfait nos exigences pour le LHC. Impressionnant.",
    avatar: "HM",
  },
  {
    name: "Sophie Leblanc",
    role: "VP Operations, Rolex SA",
    quote:
      "Chaque atelier d'horlogerie exige un contrôle thermique parfait. SensorHub est devenu indispensable.",
    avatar: "SL",
  },
];

const PLANS = [
  {
    name: "Starter",
    price: "Gratuit",
    period: "",
    features: [
      "Jusqu'à 10 capteurs",
      "Historique 7 jours",
      "Alertes email",
      "1 utilisateur",
    ],
    cta: "Commencer",
    highlight: false,
  },
  {
    name: "Business",
    price: "CHF 49",
    period: "/mois",
    features: [
      "Capteurs illimités",
      "Historique 2 ans",
      "Alertes push + SMS",
      "Équipe illimitée",
      "Analytics IA",
      "Support prioritaire",
    ],
    cta: "Essai gratuit 14j",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Sur devis",
    period: "",
    features: [
      "Tout Business +",
      "Déploiement on-premise",
      "SLA 99.99%",
      "API dédiée",
      "Account manager",
      "Formation sur site",
    ],
    cta: "Contacter",
    highlight: false,
  },
];

export default function LandingPage() {
  return (
    <>
      <div className="mesh-gradient" />
      <div className="mesh-gradient-extra" />
      <div className="noise-overlay" />

      {/* Nav */}
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25">
            <Thermometer className="size-5 text-white" />
          </div>
          <span className="text-lg font-bold text-white">SensorHub</span>
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/40">
            Swiss Made
          </span>
        </div>
        <div className="flex items-center gap-4">
          <Link
            href="/auth/login"
            className="text-sm font-medium text-white/50 transition-colors hover:text-white/80"
          >
            Connexion
          </Link>
          <Link
            href="/auth/register"
            className="rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40"
          >
            Essai gratuit
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-6 pb-20 pt-16 text-center sm:pt-24">
        <div className="mx-auto max-w-4xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-xs font-medium text-white/50">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Nouveau — Analytics IA prédictif maintenant disponible
          </div>
          <h1 className="text-5xl font-bold leading-tight tracking-tight text-white sm:text-7xl">
            Le monitoring
            <span className="bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              {" "}
              qui anticipe{" "}
            </span>
            vos besoins
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-white/40 sm:text-xl">
            Température, humidité, qualité de l&apos;air — surveillez chaque
            recoin de vos bâtiments avec une précision suisse. En temps réel.
            Sans compromis.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <Link
              href="/auth/register"
              className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-8 py-3.5 text-sm font-semibold text-white shadow-xl shadow-blue-500/30 transition-all hover:shadow-blue-500/50"
            >
              Démarrer gratuitement
              <ArrowRight className="size-4" />
            </Link>
            <Link
              href="#features"
              className="glass-card rounded-2xl px-8 py-3.5 text-sm font-medium text-white/60 transition-colors hover:text-white/90"
            >
              Découvrir les fonctionnalités
            </Link>
          </div>
        </div>

        {/* Stats bar */}
        <div className="glass-card mx-auto mt-20 grid max-w-4xl grid-cols-2 gap-6 rounded-3xl p-8 sm:grid-cols-4">
          {STATS.map((s) => (
            <div key={s.label}>
              <p className="text-3xl font-bold tracking-tight text-white">
                {s.value}
              </p>
              <p className="mt-1 text-xs text-white/35">{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Technologie de pointe,
            <br />
            simplicité absolue
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/40">
            Chaque fonctionnalité est pensée pour les professionnels les plus
            exigeants, tout en restant accessible à tous.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <div key={f.title} className="glass-card rounded-3xl p-7">
              <div
                className={`mb-4 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br ${f.gradient} shadow-lg`}
              >
                <f.icon className="size-6 text-white" />
              </div>
              <h3 className="mb-2 text-lg font-bold text-white/90">
                {f.title}
              </h3>
              <p className="text-sm leading-relaxed text-white/40">{f.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Social proof */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-16 text-center">
          <div className="mb-4 flex items-center justify-center gap-1">
            {[...Array(5)].map((_, i) => (
              <Star
                key={i}
                className="size-5 fill-yellow-500 text-yellow-500"
              />
            ))}
          </div>
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Adopté par les leaders
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/40">
            Plus de 12&apos;000 entreprises font confiance à SensorHub pour
            protéger leurs actifs critiques.
          </p>
        </div>
        <div className="grid gap-6 sm:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="glass-card rounded-3xl p-7">
              <p className="mb-6 text-sm leading-relaxed text-white/50">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600 text-xs font-bold text-white">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-white/80">
                    {t.name}
                  </p>
                  <p className="text-xs text-white/30">{t.role}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="mb-16 text-center">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Tarifs transparents
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/40">
            Commencez gratuitement. Évoluez quand vous êtes prêt.
          </p>
        </div>
        <div className="mx-auto grid max-w-5xl gap-6 sm:grid-cols-3">
          {PLANS.map((p) => (
            <div
              key={p.name}
              className={`glass-card relative rounded-3xl p-7 ${
                p.highlight
                  ? "border-blue-500/30 shadow-xl shadow-blue-500/10"
                  : ""
              }`}
            >
              {p.highlight && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-1 text-xs font-semibold text-white">
                  Populaire
                </span>
              )}
              <h3 className="text-lg font-bold text-white">{p.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold text-white">
                  {p.price}
                </span>
                {p.period && (
                  <span className="text-sm text-white/30">{p.period}</span>
                )}
              </div>
              <ul className="mt-6 space-y-3">
                {p.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-center gap-2 text-sm text-white/50"
                  >
                    <CheckCircle2 className="size-4 shrink-0 text-emerald-400" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link
                href="/auth/register"
                className={`mt-8 block rounded-xl py-2.5 text-center text-sm font-semibold transition-all ${
                  p.highlight
                    ? "bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40"
                    : "border border-white/10 bg-white/5 text-white/60 hover:bg-white/10 hover:text-white/90"
                }`}
              >
                {p.cta}
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-7xl px-6 py-24">
        <div className="glass-card overflow-hidden rounded-3xl p-12 text-center sm:p-16">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Prêt à transformer votre monitoring ?
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-white/40">
            Rejoignez 12&apos;000+ entreprises qui font confiance à SensorHub.
            Déployez vos premiers capteurs en moins de 5 minutes.
          </p>
          <Link
            href="/auth/register"
            className="mt-8 inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-10 py-4 text-sm font-semibold text-white shadow-xl shadow-blue-500/30 transition-all hover:shadow-blue-500/50"
          >
            Commencer maintenant — c&apos;est gratuit
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 px-6 py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-gradient-to-br from-blue-500 to-purple-600">
              <Thermometer className="size-3.5 text-white" />
            </div>
            <span className="text-sm font-bold text-white/60">SensorHub</span>
          </div>
          <p className="text-xs text-white/20">
            &copy; 2026 SensorHub AG — Fribourg, Suisse. Tous droits réservés.
            Swiss Made with precision.
          </p>
        </div>
      </footer>
    </>
  );
}
