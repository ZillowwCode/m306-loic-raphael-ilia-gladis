"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Wind, ChevronDown, Leaf, Factory, Sparkles } from "lucide-react";
import type { Room, AqiLevel } from "@/types/sensor";
import { DetailChart } from "./DetailChart";

const AQI_CONFIG: Record<AqiLevel, { label: string; color: string; bg: string; border: string }> = {
  good: { label: "Bon", color: "text-emerald-400", bg: "bg-emerald-500/15", border: "border-emerald-500/30" },
  moderate: { label: "Modéré", color: "text-amber-400", bg: "bg-amber-500/15", border: "border-amber-500/30" },
  unhealthy: { label: "Mauvais", color: "text-orange-400", bg: "bg-orange-500/15", border: "border-orange-500/30" },
  hazardous: { label: "Dangereux", color: "text-red-400", bg: "bg-red-500/15", border: "border-red-500/30" },
};

function getAqiColor(aqi: number) {
  if (aqi <= 50) return "#34d399";
  if (aqi <= 100) return "#fbbf24";
  if (aqi <= 200) return "#fb923c";
  return "#f87171";
}

function GaugeRing({ value, max, color, size = 64 }: { value: number; max: number; color: string; size?: number }) {
  const r = (size - 6) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.min(value / max, 1);

  return (
    <svg width={size} height={size} className="shrink-0 -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={5} />
      <motion.circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth={5}
        strokeLinecap="round"
        strokeDasharray={circ}
        initial={{ strokeDashoffset: circ }}
        animate={{ strokeDashoffset: circ * (1 - pct) }}
        transition={{ duration: 1, ease: "easeOut" }}
      />
    </svg>
  );
}

export function AirQualityPanel({ room }: { room: Room }) {
  const [open, setOpen] = useState(false);
  const cfg = AQI_CONFIG[room.aqiLevel];
  const { aqi, co2, voc, pm25 } = room.current;

  const metrics = [
    { key: "co2" as const, label: "CO₂", value: co2, unit: "ppm", max: 2000, icon: Factory, color: "#8b5cf6", chartLabel: "Historique CO₂" },
    { key: "voc" as const, label: "COV", value: voc, unit: "ppb", max: 500, icon: Wind, color: "#06b6d4", chartLabel: "Historique COV" },
    { key: "pm25" as const, label: "PM2.5", value: pm25, unit: "µg/m³", max: 100, icon: Sparkles, color: "#f59e0b", chartLabel: "Historique PM2.5" },
  ];

  return (
    <motion.div
      className={`glass-card overflow-hidden rounded-2xl border ${cfg.border}`}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <button
        onClick={() => setOpen(!open)}
        className="flex w-full items-center justify-between p-5 text-left transition-colors hover:bg-white/[0.02]"
      >
        <div className="flex items-center gap-4">
          <div className={`flex size-12 items-center justify-center rounded-2xl ${cfg.bg}`}>
            <Leaf className={`size-6 ${cfg.color}`} />
          </div>
          <div>
            <p className="text-sm font-semibold text-white/70">Qualité de l&apos;air</p>
            <div className="flex items-center gap-2">
              <span className={`text-2xl font-bold ${cfg.color}`}>{aqi}</span>
              <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cfg.bg} ${cfg.color}`}>
                {cfg.label}
              </span>
            </div>
          </div>
        </div>

        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="size-5 text-white/30" />
        </motion.div>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/5 px-5 pb-5 pt-4">
              {/* Metric cards */}
              <div className="mb-5 grid grid-cols-3 gap-3">
                {metrics.map((m) => (
                  <div key={m.key} className="flex flex-col items-center gap-2 rounded-xl bg-white/[0.03] p-3">
                    <div className="relative">
                      <GaugeRing value={m.value} max={m.max} color={m.color} />
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <m.icon className="size-3.5 text-white/30" />
                      </div>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-white">{m.value}</p>
                      <p className="text-[10px] text-white/30">{m.unit}</p>
                      <p className="mt-0.5 text-xs font-medium text-white/50">{m.label}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* AQI global chart */}
              <div className="mb-4">
                <DetailChart
                  history={room.history}
                  dataKey="aqi"
                  color={getAqiColor(aqi)}
                  gradientId={`aqi-grad-${room.id}`}
                  unit=""
                  label="Indice AQI"
                />
              </div>

              {/* Individual metric charts */}
              <div className="grid gap-4 lg:grid-cols-3">
                {metrics.map((m) => (
                  <DetailChart
                    key={m.key}
                    history={room.history}
                    dataKey={m.key}
                    color={m.color}
                    gradientId={`${m.key}-grad-${room.id}`}
                    unit={` ${m.unit}`}
                    label={m.chartLabel}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
