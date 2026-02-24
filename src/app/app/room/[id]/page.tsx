"use client";

import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Thermometer,
  Droplets,
  TrendingUp,
  TrendingDown,
  Minus,
  Clock,
  Gauge,
  ArrowUpRight,
  ArrowDownRight,
  BarChart3,
  BatteryFull,
  BatteryMedium,
  BatteryLow,
  Battery,
  BatteryWarning,
  AlertTriangle,
} from "lucide-react";
import { useSensors } from "@/context/SensorContext";
import { useRefData } from "@/context/RefDataContext";
import { RoomIcon } from "@/components/RoomIcon";
import { StatusBadge } from "@/components/StatusBadge";
import { DetailChart } from "@/components/DetailChart";
import { StatCard } from "@/components/StatCard";
import { AirQualityPanel } from "@/components/AirQualityPanel";

const TREND_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  TrendingUp,
  TrendingDown,
  Minus,
};

const FALLBACK_TRENDS: Record<string, { label: string; icon_name: string; color_class: string }> = {
  rising: { label: "En hausse", icon_name: "TrendingUp", color_class: "text-rose-400" },
  falling: { label: "En baisse", icon_name: "TrendingDown", color_class: "text-blue-400" },
  stable: { label: "Stable", icon_name: "Minus", color_class: "text-zinc-400" },
};

function getTempColor(temp: number) {
  if (temp <= 15) return "from-blue-400 to-cyan-300";
  if (temp <= 20) return "from-cyan-400 to-emerald-300";
  if (temp <= 23) return "from-emerald-400 to-yellow-300";
  return "from-orange-400 to-rose-300";
}

export default function RoomDetail() {
  const params = useParams();
  const router = useRouter();
  const { getRoom } = useSensors();
  const { trends, appSettings } = useRefData();
  const room = getRoom(params.id as string);

  if (!room) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <motion.div
          className="flex flex-col items-center gap-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          <motion.div
            className="size-8 rounded-full border-2 border-white/20 border-t-white/80"
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          />
          <p className="text-sm text-white/40">Chargement du capteur...</p>
        </motion.div>
      </div>
    );
  }

  const temps = room.history.map((r) => r.temperature);
  const humids = room.history.map((r) => r.humidity);
  const minTemp = Math.min(...temps);
  const maxTemp = Math.max(...temps);
  const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);
  const minHumid = Math.min(...humids);
  const maxHumid = Math.max(...humids);
  const avgHumid = Math.round(humids.reduce((a, b) => a + b, 0) / humids.length);

  const trendData = trends[room.trend] ?? FALLBACK_TRENDS[room.trend];
  const TrendIcon = TREND_ICONS[trendData.icon_name] ?? Minus;

  function getBatIcon(pct: number) {
    if (pct <= 15) return BatteryLow;
    if (pct <= 50) return BatteryMedium;
    if (pct <= 85) return Battery;
    return BatteryFull;
  }
  function getBatColor(pct: number) {
    if (pct <= 15) return "bg-gradient-to-br from-red-500/20 to-rose-500/20";
    if (pct <= 30) return "bg-gradient-to-br from-amber-500/20 to-orange-500/20";
    return "bg-gradient-to-br from-emerald-500/20 to-teal-500/20";
  }

  return (
    <>
      <div className="mesh-gradient" />
      <div className="mesh-gradient-extra" />
      <div className="noise-overlay" />

      <div className="mx-auto min-h-screen max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back button */}
        <motion.button
          onClick={() => router.push("/app")}
          className="glass-card mb-8 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-white/60 transition-colors hover:text-white/90"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -2 }}
        >
          <ArrowLeft className="size-4" />
          Tableau de bord
        </motion.button>

        {/* Room header */}
        <motion.div
          className="glass-card mb-8 overflow-hidden rounded-3xl p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-center gap-4">
              <motion.div
                className="flex size-16 items-center justify-center rounded-3xl bg-white/10 backdrop-blur-sm"
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", stiffness: 300, damping: 20, delay: 0.2 }}
              >
                <RoomIcon icon={room.icon} className="size-8 text-white/80" />
              </motion.div>
              <div>
                <div className="mb-1 flex items-center gap-3">
                  <h1 className="text-2xl font-bold text-white sm:text-3xl">
                    {room.name}
                  </h1>
                  <StatusBadge status={room.status} />
                </div>
                <p className="text-sm text-white/40">
                  <span className="mr-2 font-mono text-white/25">#{String(room.number).padStart(3, "0")}</span>
                  {room.floor}
                </p>
              </div>
            </div>

            {/* Big temperature display */}
            <motion.div
              className="text-right"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
            >
              <motion.span
                className={`bg-gradient-to-r ${getTempColor(room.current.temperature)} bg-clip-text text-6xl font-bold tracking-tighter text-transparent sm:text-7xl`}
                key={room.current.temperature}
                initial={{ opacity: 0.5 }}
                animate={{ opacity: 1 }}
              >
                {room.current.temperature}°C
              </motion.span>
              <div className="mt-1 flex items-center justify-end gap-2">
                <TrendIcon className={`size-4 ${trendData.color_class}`} />
                <span className={`text-sm font-medium ${trendData.color_class}`}>
                  {trendData.label}
                </span>
                <span className="text-xs text-white/25">
                  • {room.current.timestamp.toLocaleTimeString("fr-CH")}
                </span>
              </div>
            </motion.div>
          </div>
        </motion.div>

        {/* Low battery alert */}
        {room.battery <= 15 && (
          <motion.div
            className="mb-8 overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-500/10 via-orange-500/10 to-red-500/10"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
          >
            <div className="flex items-center gap-4 p-5">
              <motion.div
                className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-red-500/20"
                animate={{ scale: [1, 1.08, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                <BatteryWarning className="size-6 text-red-400" />
              </motion.div>
              <div>
                <div className="flex items-center gap-2">
                  <AlertTriangle className="size-4 text-red-400" />
                  <p className="text-sm font-bold text-red-300">Batterie critique — {Math.round(room.battery)}%</p>
                </div>
                <p className="mt-1 text-xs text-white/40">
                  Le capteur de cette pièce a une batterie très faible. Remplacez la pile CR2450 pour éviter toute interruption de service.
                </p>
              </div>
            </div>
            <div className="h-1 bg-white/5">
              <motion.div
                className="h-full bg-gradient-to-r from-red-500 to-orange-500"
                initial={{ width: 0 }}
                animate={{ width: `${room.battery}%` }}
                transition={{ duration: 1, ease: "easeOut" }}
              />
            </div>
          </motion.div>
        )}

        {/* Stats grid */}
        <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <StatCard
            icon={Thermometer}
            label="Température moy."
            value={`${avgTemp}°C`}
            sub={`Min ${minTemp}° / Max ${maxTemp}°`}
            color="bg-gradient-to-br from-orange-500/20 to-rose-500/20"
            delay={0.1}
          />
          <StatCard
            icon={Droplets}
            label="Humidité moy."
            value={`${avgHumid}%`}
            sub={`Min ${minHumid}% / Max ${maxHumid}%`}
            color="bg-gradient-to-br from-blue-500/20 to-cyan-500/20"
            delay={0.15}
          />
          <StatCard
            icon={Gauge}
            label="Amplitude temp."
            value={`${(maxTemp - minTemp).toFixed(1)}°C`}
            sub={`Sur ${room.history.length} mesures`}
            color="bg-gradient-to-br from-purple-500/20 to-fuchsia-500/20"
            delay={0.2}
          />
          <StatCard
            icon={Clock}
            label="Fréquence"
            value="3 sec"
            sub="Mise à jour en temps réel"
            color="bg-gradient-to-br from-emerald-500/20 to-teal-500/20"
            delay={0.25}
          />
          <StatCard
            icon={getBatIcon(room.battery)}
            label="Batterie capteur"
            value={`${Math.round(room.battery)}%`}
            sub={room.battery <= 15 ? "Remplacement recommandé" : room.battery <= 30 ? "Batterie faible" : "Bon état"}
            color={getBatColor(room.battery)}
            delay={0.3}
          />
        </div>

        {/* Charts */}
        <div className="mb-8 grid gap-6 lg:grid-cols-2">
          <DetailChart
            history={room.history}
            dataKey="temperature"
            color="#f59e0b"
            gradientId={`temp-grad-${room.id}`}
            unit="°"
            label="Historique Température"
          />
          <DetailChart
            history={room.history}
            dataKey="humidity"
            color="#3b82f6"
            gradientId={`hum-grad-${room.id}`}
            unit="%"
            label="Historique Humidité"
          />
        </div>

        {/* Air Quality panel */}
        <div className="mb-8">
          <AirQualityPanel room={room} />
        </div>

        {/* Live readings table */}
        <motion.div
          className="glass-card overflow-hidden rounded-2xl"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <div className="border-b border-white/5 px-5 py-4">
            <div className="flex items-center gap-2">
              <BarChart3 className="size-4 text-white/40" />
              <h3 className="text-sm font-semibold text-white/70">Dernières mesures</h3>
              <motion.span
                className="ml-auto size-2 rounded-full bg-emerald-400"
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
              <span className="text-xs text-white/30">Live</span>
            </div>
          </div>
          <div className="max-h-64 overflow-y-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/5 text-xs text-white/30">
                  <th className="px-5 py-2.5 text-left font-medium">Heure</th>
                  <th className="px-5 py-2.5 text-right font-medium">Temp.</th>
                  <th className="px-5 py-2.5 text-right font-medium">Humidité</th>
                  <th className="px-5 py-2.5 text-right font-medium">CO₂</th>
                  <th className="px-5 py-2.5 text-right font-medium">AQI</th>
                  <th className="px-5 py-2.5 text-right font-medium">Variation</th>
                </tr>
              </thead>
              <tbody>
                {[...room.history].reverse().slice(0, 15).map((reading, i) => {
                  const prev = room.history[room.history.length - 1 - i - 1];
                  const diff = prev ? reading.temperature - prev.temperature : 0;
                  return (
                    <motion.tr
                      key={i}
                      className="border-b border-white/[0.03] text-sm transition-colors hover:bg-white/[0.03]"
                      initial={i === 0 ? { backgroundColor: "rgba(52, 211, 153, 0.08)" } : {}}
                      animate={{ backgroundColor: "rgba(0,0,0,0)" }}
                      transition={{ duration: 2 }}
                    >
                      <td className="px-5 py-2.5 font-mono text-xs text-white/50">
                        {reading.timestamp.toLocaleTimeString("fr-CH")}
                      </td>
                      <td className="px-5 py-2.5 text-right font-semibold text-white/80">
                        {reading.temperature}°C
                      </td>
                      <td className="px-5 py-2.5 text-right text-white/60">
                        {reading.humidity}%
                      </td>
                      <td className="px-5 py-2.5 text-right font-mono text-xs text-white/50">
                        {reading.co2}
                      </td>
                      <td className={`px-5 py-2.5 text-right text-xs font-semibold ${
                        reading.aqi <= 50 ? "text-emerald-400" : reading.aqi <= 100 ? "text-amber-400" : reading.aqi <= 200 ? "text-orange-400" : "text-red-400"
                      }`}>
                        {reading.aqi}
                      </td>
                      <td className="px-5 py-2.5 text-right">
                        {diff !== 0 ? (
                          <span className={`inline-flex items-center gap-0.5 text-xs font-medium ${diff > 0 ? "text-rose-400" : "text-blue-400"}`}>
                            {diff > 0 ? <ArrowUpRight className="size-3" /> : <ArrowDownRight className="size-3" />}
                            {Math.abs(diff).toFixed(1)}°
                          </span>
                        ) : (
                          <span className="text-xs text-white/20">—</span>
                        )}
                      </td>
                    </motion.tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>

        {/* Footer */}
        <motion.footer
          className="mt-12 border-t border-white/5 pb-6 pt-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <p className="text-xs text-white/20">
            {(appSettings.footer_room ?? "M306 — EPAI Fribourg • Capteur #{number} • Données simulées en temps réel").replace("{number}", String(room.number).padStart(3, "0"))}
          </p>
        </motion.footer>
      </div>
    </>
  );
}
