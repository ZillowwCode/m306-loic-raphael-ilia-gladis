"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Wifi,
  Radio,
  CheckCircle2,
  Loader2,
  Signal,
  Zap,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import { RoomIcon } from "./RoomIcon";
import type { RoomConfig } from "@/types/sensor";
import { useSensors } from "@/context/SensorContext";
import { useRefData } from "@/context/RefDataContext";

type WizardStep = "scanning" | "select" | "connecting" | "calibrating" | "configure" | "done";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Wifi,
  Radio,
  Signal,
  Zap,
};

function generateSensorId() {
  const hex = () => Math.floor(Math.random() * 256).toString(16).padStart(2, "0").toUpperCase();
  return `SH-${hex()}${hex()}-${hex()}${hex()}`;
}

function generateFirmware() {
  return `v${Math.floor(Math.random() * 3) + 2}.${Math.floor(Math.random() * 10)}.${Math.floor(Math.random() * 20)}`;
}

function generateSignal() {
  return Math.floor(Math.random() * 30) + 70;
}

interface FakeSensor {
  id: string;
  firmware: string;
  signal: number;
  type: string;
}

function generateFakeSensors(): FakeSensor[] {
  const types = ["TempHum Pro", "AirSense X2", "ClimateNode v3", "EnvTracker S1"];
  const count = 2 + Math.floor(Math.random() * 2);
  return Array.from({ length: count }, () => ({
    id: generateSensorId(),
    firmware: generateFirmware(),
    signal: generateSignal(),
    type: types[Math.floor(Math.random() * types.length)],
  }));
}

export function AddRoomWizard({ onClose }: { onClose: () => void }) {
  const { addRoom, configs } = useSensors();
  const { icons, floors, wizardSteps } = useRefData();
  const [step, setStep] = useState<WizardStep>("scanning");
  const [scanProgress, setScanProgress] = useState(0);

  const [fakeSensors] = useState(generateFakeSensors);
  const [selectedSensor, setSelectedSensor] = useState<FakeSensor | null>(null);

  const stepsMap = useMemo(
    () => Object.fromEntries(wizardSteps.map((s) => [s.id, s])),
    [wizardSteps]
  );

  const [name, setName] = useState("");
  const [icon, setIcon] = useState("sofa");
  const [floor, setFloor] = useState<string>(floors[1]?.name ?? "Rez-de-chaussée");
  const [number, setNumber] = useState(() => {
    const maxNum = configs.reduce((max, c) => Math.max(max, c.number), 0);
    return maxNum + 1;
  });

  const autoAdvance = useCallback((next: WizardStep, duration: number) => {
    const timer = setTimeout(() => setStep(next), duration);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (step === "scanning") {
      const interval = setInterval(() => {
        setScanProgress((p) => Math.min(p + Math.random() * 15, 100));
      }, 300);
      const cleanup = autoAdvance("select", stepsMap.scanning?.duration_ms ?? 3000);
      return () => { clearInterval(interval); cleanup(); };
    }
    if (step === "connecting") return autoAdvance("calibrating", stepsMap.connecting?.duration_ms ?? 2500);
    if (step === "calibrating") return autoAdvance("configure", stepsMap.calibrating?.duration_ms ?? 2000);
  }, [step, autoAdvance, stepsMap]);

  const handleSubmit = () => {
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "") || `room-${Date.now()}`;
    const config: RoomConfig = {
      id: slug,
      number,
      name: name || `Pièce ${number}`,
      icon,
      floor,
      baseTemp: 20 + Math.random() * 4,
      baseHumidity: 35 + Math.random() * 30,
      variance: 0.8 + Math.random() * 1.5,
    };
    addRoom(config);
    setStep("done");
    setTimeout(onClose, 1500);
  };

  const stepVariants = {
    initial: { opacity: 0, y: 20, scale: 0.97 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, y: -20, scale: 0.97 },
  };

  const renderAutoStep = (s: "scanning" | "connecting" | "calibrating") => {
    const dbStep = stepsMap[s];
    const cfg = {
      title: dbStep?.title ?? s,
      description: dbStep?.description ?? "",
    };
    const StepIcon = ICON_MAP[dbStep?.icon_name ?? "Wifi"] ?? Wifi;

    return (
      <motion.div
        key={s}
        variants={stepVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        transition={{ duration: 0.4 }}
        className="flex flex-col items-center gap-6 py-8 text-center"
      >
        <motion.div
          className="relative flex size-20 items-center justify-center"
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          <div className="absolute inset-0 rounded-full bg-blue-500/20 blur-xl" />
          <div className="relative flex size-20 items-center justify-center rounded-full border border-blue-500/30 bg-blue-500/10">
            <StepIcon className="size-8 text-blue-400" />
          </div>
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-blue-400/50"
            animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
        </motion.div>

        <div>
          <h3 className="text-xl font-bold text-white">{cfg.title}</h3>
          <p className="mt-1 text-sm text-white/40">{cfg.description}</p>
        </div>

        {s === "scanning" && (
          <div className="w-full max-w-xs">
            <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                style={{ width: `${scanProgress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
            <p className="mt-2 font-mono text-xs text-white/25">
              {Math.round(scanProgress)}% — 2.4 GHz / 5 GHz
            </p>
          </div>
        )}

        {s === "connecting" && (
          <Loader2 className="size-5 animate-spin text-white/30" />
        )}

        {s === "calibrating" && (
          <div className="flex gap-2">
            {[0, 1, 2].map((i) => (
              <motion.div
                key={i}
                className="size-2 rounded-full bg-emerald-400"
                animate={{ opacity: [0.2, 1, 0.2] }}
                transition={{ duration: 1, delay: i * 0.3, repeat: Infinity }}
              />
            ))}
          </div>
        )}
      </motion.div>
    );
  };

  const renderSelectSensor = () => (
    <motion.div
      key="select"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.4 }}
      className="space-y-5 py-4"
    >
      <div className="text-center">
        <h3 className="text-xl font-bold text-white">
          {fakeSensors.length} capteur{fakeSensors.length > 1 ? "s" : ""} détecté{fakeSensors.length > 1 ? "s" : ""}
        </h3>
        <p className="mt-1 text-sm text-white/40">Sélectionnez le capteur à associer</p>
      </div>

      <div className="space-y-2">
        {fakeSensors.map((sensor) => (
          <button
            key={sensor.id}
            onClick={() => setSelectedSensor(sensor)}
            className={`w-full rounded-2xl border p-4 text-left transition-all ${
              selectedSensor?.id === sensor.id
                ? "border-blue-500/50 bg-blue-500/10"
                : "border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/[0.07]"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className={`flex size-10 items-center justify-center rounded-xl ${
                  selectedSensor?.id === sensor.id ? "bg-blue-500/20" : "bg-white/10"
                }`}>
                  <Radio className={`size-5 ${selectedSensor?.id === sensor.id ? "text-blue-400" : "text-white/40"}`} />
                </div>
                <div>
                  <p className={`text-sm font-semibold ${selectedSensor?.id === sensor.id ? "text-blue-300" : "text-white/80"}`}>
                    {sensor.type}
                  </p>
                  <p className="font-mono text-xs text-white/30">{sensor.id}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-1">
                  <Signal className={`size-3 ${sensor.signal > 85 ? "text-emerald-400" : "text-amber-400"}`} />
                  <span className="text-xs text-white/40">{sensor.signal}%</span>
                </div>
                <p className="text-[10px] text-white/25">{sensor.firmware}</p>
              </div>
            </div>
          </button>
        ))}
      </div>

      <button
        onClick={() => {
          if (!selectedSensor) setSelectedSensor(fakeSensors[0]);
          setStep("connecting");
        }}
        disabled={!selectedSensor}
        className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 disabled:opacity-30 disabled:shadow-none"
      >
        Connecter
        <ArrowRight className="ml-1 inline size-4" />
      </button>
    </motion.div>
  );

  const renderConfigure = () => (
    <motion.div
      key="configure"
      variants={stepVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.4 }}
      className="space-y-5 py-4"
    >
      <div className="flex items-center gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/20">
          <CheckCircle2 className="size-5 text-emerald-400" />
        </div>
        <div>
          <p className="text-sm font-semibold text-emerald-300">Capteur connecté</p>
          <p className="font-mono text-xs text-white/30">
            {selectedSensor?.id ?? fakeSensors[0]?.id} — {selectedSensor?.type ?? fakeSensors[0]?.type}
          </p>
        </div>
      </div>

      <div className="space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/50">Nom de la pièce</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ex: Chambre parentale"
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/50">Numéro</label>
          <input
            type="number"
            value={number}
            onChange={(e) => setNumber(parseInt(e.target.value) || 0)}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/50">Étage</label>
          <div className="flex flex-wrap gap-2">
            {floors.map((f) => (
              <button
                key={f.id}
                onClick={() => setFloor(f.name)}
                className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                  floor === f.name
                    ? "border-blue-500/50 bg-blue-500/20 text-blue-300"
                    : "border-white/10 bg-white/5 text-white/40 hover:bg-white/10"
                }`}
              >
                {f.name}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-white/50">Icône</label>
          <div className="grid grid-cols-6 gap-2">
            {icons.map((ic) => (
              <button
                key={ic.id}
                onClick={() => setIcon(ic.id)}
                title={ic.label}
                className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 transition-all ${
                  icon === ic.id
                    ? "border-blue-500/50 bg-blue-500/20"
                    : "border-white/10 bg-white/5 hover:bg-white/10"
                }`}
              >
                <RoomIcon icon={ic.id} className={`size-5 ${icon === ic.id ? "text-blue-300" : "text-white/40"}`} />
                <span className={`text-[9px] ${icon === ic.id ? "text-blue-300" : "text-white/25"}`}>{ic.label}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="flex gap-3 pt-2">
        <button
          onClick={onClose}
          className="flex-1 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-white/50 transition-colors hover:bg-white/10"
        >
          <ArrowLeft className="mr-1 inline size-4" />
          Annuler
        </button>
        <button
          onClick={handleSubmit}
          disabled={!name.trim()}
          className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 disabled:opacity-30 disabled:shadow-none"
        >
          Ajouter
          <ArrowRight className="ml-1 inline size-4" />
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
      className="flex flex-col items-center gap-4 py-12 text-center"
    >
      <motion.div
        className="flex size-16 items-center justify-center rounded-full bg-emerald-500/20"
        initial={{ scale: 0 }}
        animate={{ scale: 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <Sparkles className="size-7 text-emerald-400" />
      </motion.div>
      <h3 className="text-xl font-bold text-white">Pièce ajoutée !</h3>
      <p className="text-sm text-white/40">Retour au dashboard...</p>
    </motion.div>
  );

  const progressSteps: WizardStep[] = ["scanning", "select", "connecting", "calibrating", "configure"];
  const currentIdx = progressSteps.indexOf(step === "done" ? "configure" : step);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget && (step === "configure" || step === "select")) onClose(); }}
    >
      <motion.div
        className="glass-card relative mx-4 w-full max-w-lg overflow-hidden rounded-3xl p-6"
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 30 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <div className="mb-6 flex gap-1.5">
          {progressSteps.map((_, i) => (
            <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/5">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-purple-500"
                initial={{ width: 0 }}
                animate={{ width: i <= currentIdx ? "100%" : "0%" }}
                transition={{ duration: 0.5, delay: i <= currentIdx ? i * 0.1 : 0 }}
              />
            </div>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {step === "scanning" && renderAutoStep("scanning")}
          {step === "select" && renderSelectSensor()}
          {step === "connecting" && renderAutoStep("connecting")}
          {step === "calibrating" && renderAutoStep("calibrating")}
          {step === "configure" && renderConfigure()}
          {step === "done" && renderDone()}
        </AnimatePresence>
      </motion.div>
    </motion.div>
  );
}
