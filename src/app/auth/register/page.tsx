"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  User,
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Thermometer,
  Sparkles,
  ImageIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useRefData } from "@/context/RefDataContext";
import { RoomIcon } from "@/components/RoomIcon";

type Step = "account" | "identity" | "building" | "done";
const STEPS: Step[] = ["account", "identity", "building", "done"];

const stepMeta: Record<
  Exclude<Step, "done">,
  { title: string; subtitle: string }
> = {
  account: {
    title: "Créer votre compte",
    subtitle: "Choisissez votre méthode de connexion",
  },
  identity: {
    title: "Votre identité",
    subtitle: "Comment devons-nous vous appeler ?",
  },
  building: {
    title: "Votre bâtiment",
    subtitle: "Configurez votre espace de monitoring",
  },
};

export default function RegisterPage() {
  const router = useRouter();
  const { icons } = useRefData();
  const [step, setStep] = useState<Step>("account");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  // Step 1 — Account
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  // Step 2 — Identity
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Step 3 — Building
  const [buildingName, setBuildingName] = useState("Ma Maison");
  const [importDefaults, setImportDefaults] = useState(true);

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        setEmail(user.email ?? "");
        setStep("identity");
      }
    });
  }, []);

  const currentIdx = STEPS.indexOf(step);

  const handleSignUp = async () => {
    setLoading(true);
    setError("");

    const { data, error: err } = await supabase.auth.signUp({
      email,
      password,
    });

    if (err) {
      setError(
        err.message === "User already registered"
          ? "Cet email est déjà utilisé"
          : err.message
      );
      setLoading(false);
      return;
    }

    if (!data.session) {
      setError("Impossible de créer la session. Réessayez.");
      setLoading(false);
      return;
    }

    setLoading(false);
    setStep("identity");
  };

  const handleSaveIdentity = () => {
    setStep("building");
  };

  const handleFinish = async () => {
    setLoading(true);
    setError("");

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Session expirée. Veuillez vous reconnecter.");
        setLoading(false);
        return;
      }

      const { error: profileErr } = await supabase
        .from("profiles")
        .update({
          full_name: fullName || null,
          avatar_url: avatarUrl || null,
          building_name: buildingName || "Ma Maison",
          onboarding_completed: true,
          updated_at: new Date().toISOString(),
        })
        .eq("id", user.id);

      if (profileErr) {
        console.error("Profile update error:", profileErr);
        setError("Erreur lors de la mise à jour du profil.");
        setLoading(false);
        return;
      }

      if (importDefaults) {
        const { error: rpcErr } = await supabase.rpc("copy_default_rooms", {
          p_user_id: user.id,
        });
        if (rpcErr) {
          console.error("copy_default_rooms error:", rpcErr);
        }
      }

      setLoading(false);
      setStep("done");
      setTimeout(() => {
        router.push("/app");
        router.refresh();
      }, 2000);
    } catch (e) {
      console.error("handleFinish error:", e);
      setError("Une erreur est survenue. Réessayez.");
      setLoading(false);
    }
  };

  const stepVariants = {
    initial: { opacity: 0, x: 40 },
    animate: { opacity: 1, x: 0 },
    exit: { opacity: 0, x: -40 },
  };

  const renderAccount = () => (
    <motion.div
      key="account"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <div className="space-y-3">
        <div className="relative">
          <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="vous@exemple.com"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>
        <div className="relative">
          <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
          <input
            type={showPassword ? "text" : "password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mot de passe (min. 6 caractères)"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-10 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/25 hover:text-white/50"
          >
            {showPassword ? (
              <EyeOff className="size-4" />
            ) : (
              <Eye className="size-4" />
            )}
          </button>
        </div>
      </div>

      {error && (
        <motion.p
          className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.p>
      )}

      <button
        onClick={handleSignUp}
        disabled={loading || !email || password.length < 6}
        className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 disabled:opacity-30"
      >
        {loading ? (
          <Loader2 className="mx-auto size-5 animate-spin" />
        ) : (
          <>
            Créer le compte
            <ArrowRight className="ml-1.5 inline size-4" />
          </>
        )}
      </button>

      <p className="text-center text-xs text-white/25">
        Déjà un compte ?{" "}
        <Link
          href="/auth/login"
          className="font-medium text-blue-400 hover:text-blue-300"
        >
          Se connecter
        </Link>
      </p>
    </motion.div>
  );

  const renderIdentity = () => (
    <motion.div
      key="identity"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <div className="flex flex-col items-center gap-4">
        {avatarUrl ? (
          <img
            src={avatarUrl}
            alt=""
            className="size-20 rounded-full border-2 border-white/20 object-cover"
          />
        ) : (
          <div className="flex size-20 items-center justify-center rounded-full border-2 border-dashed border-white/20 bg-white/5">
            <ImageIcon className="size-8 text-white/20" />
          </div>
        )}
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/50">
          Nom complet
        </label>
        <div className="relative">
          <User className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            placeholder="Jean Dupont"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/50">
          URL de l&apos;avatar (optionnel)
        </label>
        <div className="relative">
          <ImageIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
          <input
            type="url"
            value={avatarUrl}
            onChange={(e) => setAvatarUrl(e.target.value)}
            placeholder="https://..."
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={() => setStep("account")}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/50 transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="mr-1 inline size-4" />
          Retour
        </button>
        <button
          onClick={handleSaveIdentity}
          className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40"
        >
          Continuer
          <ArrowRight className="ml-1.5 inline size-4" />
        </button>
      </div>
    </motion.div>
  );

  const renderBuilding = () => (
    <motion.div
      key="building"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/50">
          Nom du bâtiment
        </label>
        <div className="relative">
          <Building2 className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
          <input
            type="text"
            value={buildingName}
            onChange={(e) => setBuildingName(e.target.value)}
            placeholder="Ma Maison"
            className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-white/50">
          Pièces par défaut
        </label>
        <button
          onClick={() => setImportDefaults(!importDefaults)}
          className={`w-full rounded-xl border p-4 text-left transition-all ${
            importDefaults
              ? "border-blue-500/50 bg-blue-500/10"
              : "border-white/10 bg-white/5"
          }`}
        >
          <div className="flex items-center justify-between">
            <div>
              <p
                className={`text-sm font-medium ${importDefaults ? "text-blue-300" : "text-white/60"}`}
              >
                Importer les pièces par défaut
              </p>
              <p className="mt-0.5 text-xs text-white/30">
                8 pièces préconfigurées (Salon, Cuisine, Chambres...)
              </p>
            </div>
            <div
              className={`flex size-5 items-center justify-center rounded-md border transition-all ${
                importDefaults
                  ? "border-blue-500 bg-blue-500"
                  : "border-white/20 bg-white/5"
              }`}
            >
              {importDefaults && (
                <CheckCircle2 className="size-3.5 text-white" />
              )}
            </div>
          </div>
          {importDefaults && (
            <motion.div
              className="mt-3 flex flex-wrap gap-1.5"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
            >
              {icons.slice(0, 8).map((ic) => (
                <span
                  key={ic.id}
                  className="flex items-center gap-1 rounded-lg bg-white/5 px-2 py-1"
                >
                  <RoomIcon
                    icon={ic.id}
                    className="size-3.5 text-white/40"
                  />
                  <span className="text-[10px] text-white/40">{ic.label}</span>
                </span>
              ))}
            </motion.div>
          )}
        </button>
      </div>

      {error && (
        <motion.p
          className="rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs text-red-300"
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
        >
          {error}
        </motion.p>
      )}

      <div className="flex gap-3 pt-2">
        <button
          onClick={() => setStep("identity")}
          className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/50 transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="mr-1 inline size-4" />
          Retour
        </button>
        <button
          onClick={handleFinish}
          disabled={loading}
          className="flex-1 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:shadow-emerald-500/40 disabled:opacity-50"
        >
          {loading ? (
            <Loader2 className="mx-auto size-5 animate-spin" />
          ) : (
            <>
              Terminer
              <CheckCircle2 className="ml-1.5 inline size-4" />
            </>
          )}
        </button>
      </div>
    </motion.div>
  );

  const renderDone = () => (
    <motion.div
      key="done"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex flex-col items-center gap-4 py-8 text-center"
    >
      <motion.div
        className="flex size-20 items-center justify-center rounded-full bg-emerald-500/20"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <Sparkles className="size-9 text-emerald-400" />
      </motion.div>
      <h3 className="text-2xl font-bold text-white">Bienvenue !</h3>
      <p className="text-sm text-white/40">
        Votre espace est prêt. Redirection vers le tableau de bord...
      </p>
      <motion.div
        className="mt-2 size-6 rounded-full border-2 border-white/20 border-t-white/80"
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      />
    </motion.div>
  );

  const progressSteps = STEPS;
  const progressIdx = progressSteps.indexOf(step === "done" ? "done" : step);

  return (
    <>
      <div className="mesh-gradient" />
      <div className="mesh-gradient-extra" />
      <div className="noise-overlay" />

      <div className="flex min-h-screen items-center justify-center px-4">
        <motion.div
          className="glass-card w-full max-w-md rounded-3xl p-8"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, type: "spring", stiffness: 200 }}
        >
          {/* Logo + Step info */}
          {step !== "done" && (
            <div className="mb-6 text-center">
              <motion.div
                className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{
                  type: "spring",
                  stiffness: 300,
                  damping: 20,
                  delay: 0.1,
                }}
              >
                <Thermometer className="size-6 text-white" />
              </motion.div>
              <h1 className="text-xl font-bold text-white">
                {stepMeta[step as keyof typeof stepMeta]?.title}
              </h1>
              <p className="mt-0.5 text-sm text-white/40">
                {stepMeta[step as keyof typeof stepMeta]?.subtitle}
              </p>
            </div>
          )}

          {/* Progress bar */}
          <div className="mb-6 flex gap-1.5">
            {progressSteps.map((_, i) => (
              <div
                key={i}
                className="h-1 flex-1 overflow-hidden rounded-full bg-white/5"
              >
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                  initial={{ width: 0 }}
                  animate={{ width: i <= progressIdx ? "100%" : "0%" }}
                  transition={{ duration: 0.4, delay: i * 0.08 }}
                />
              </div>
            ))}
          </div>

          <AnimatePresence mode="wait">
            {step === "account" && renderAccount()}
            {step === "identity" && renderIdentity()}
            {step === "building" && renderBuilding()}
            {step === "done" && renderDone()}
          </AnimatePresence>
        </motion.div>
      </div>
    </>
  );
}
