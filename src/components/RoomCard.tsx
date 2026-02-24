"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Droplets, TrendingUp, TrendingDown, Minus, ArrowRight, Battery, BatteryLow, BatteryMedium, BatteryFull, Leaf } from "lucide-react";
import type { Room, AqiLevel } from "@/types/sensor";
import { RoomIcon } from "./RoomIcon";
import { StatusBadge } from "./StatusBadge";
import { MiniChart } from "./MiniChart";
import { useRefData } from "@/context/RefDataContext";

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

const AQI_BADGE: Record<AqiLevel, { label: string; color: string; bg: string }> = {
  good: { label: "Bon", color: "text-emerald-400", bg: "bg-emerald-500/15" },
  moderate: { label: "Modéré", color: "text-amber-400", bg: "bg-amber-500/15" },
  unhealthy: { label: "Mauvais", color: "text-orange-400", bg: "bg-orange-500/15" },
  hazardous: { label: "Danger", color: "text-red-400", bg: "bg-red-500/15" },
};

function getBatteryIcon(pct: number) {
  if (pct <= 15) return BatteryLow;
  if (pct <= 50) return BatteryMedium;
  if (pct <= 85) return Battery;
  return BatteryFull;
}

function getBatteryColor(pct: number) {
  if (pct <= 15) return "text-red-400";
  if (pct <= 30) return "text-amber-400";
  return "text-emerald-400";
}

function getChartColor(status: Room["status"]) {
  if (status === "critical") return "#f87171";
  if (status === "warning") return "#fbbf24";
  return "#34d399";
}

function getTempColor(temp: number) {
  if (temp <= 15) return "from-blue-400 to-cyan-300";
  if (temp <= 20) return "from-cyan-400 to-emerald-300";
  if (temp <= 23) return "from-emerald-400 to-yellow-300";
  return "from-orange-400 to-rose-300";
}

export function RoomCard({ room, index }: { room: Room; index: number }) {
  const { trends } = useRefData();
  const trendData = trends[room.trend] ?? FALLBACK_TRENDS[room.trend];
  const TrendIcon = TREND_ICONS[trendData.icon_name] ?? Minus;

  return (
    <Link href={`/app/room/${room.id}`} className="block">
      <motion.div
        className="glass-card group relative cursor-pointer overflow-hidden rounded-3xl p-6"
        initial={{ opacity: 0, y: 30, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.5,
          delay: index * 0.08,
          type: "spring",
          stiffness: 200,
          damping: 25,
        }}
        whileHover={{ y: -4, scale: 1.02 }}
        layout
      >
        {/* Ambient glow */}
        <div className="pointer-events-none absolute -right-8 -top-8 size-32 rounded-full bg-gradient-to-br from-white/5 to-transparent blur-2xl transition-all duration-700 group-hover:from-white/10" />

        {/* Room number watermark */}
        <span className="pointer-events-none absolute right-4 top-3 font-mono text-[11px] font-semibold tracking-wider text-white/15">
          #{String(room.number).padStart(3, "0")}
        </span>

        {/* Header */}
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className="flex size-10 items-center justify-center rounded-2xl bg-white/10 backdrop-blur-sm"
              whileHover={{ rotate: [0, -10, 10, 0] }}
              transition={{ duration: 0.5 }}
            >
              <RoomIcon icon={room.icon} className="size-5 text-white/80" />
            </motion.div>
            <div>
              <h3 className="font-semibold text-white/90">
                <span className="mr-1.5 font-mono text-xs text-white/30">{room.number}</span>
                {room.name}
              </h3>
              <p className="text-xs text-white/40">{room.floor}</p>
            </div>
          </div>
          <StatusBadge status={room.status} />
        </div>

        {/* Temperature */}
        <div className="mb-1 flex items-end gap-2">
          <motion.span
            className={`bg-gradient-to-r ${getTempColor(room.current.temperature)} bg-clip-text text-4xl font-bold tracking-tight text-transparent`}
            key={room.current.temperature}
            initial={{ opacity: 0.5, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {room.current.temperature}°
          </motion.span>
          <div className="mb-1.5 flex items-center gap-1">
            <TrendIcon className={`size-4 ${trendData.color_class}`} />
            <span className={`text-xs font-medium ${trendData.color_class}`}>
              {trendData.label}
            </span>
          </div>
        </div>

        {/* Humidity + AQI + Battery row */}
        <div className="mb-4 flex flex-wrap items-center gap-x-3 gap-y-1">
          <div className="flex items-center gap-1 text-white/50">
            <Droplets className="size-3.5" />
            <span className="text-sm">{room.current.humidity}%</span>
          </div>
          <div className={`flex items-center gap-1 ${AQI_BADGE[room.aqiLevel].color}`}>
            <Leaf className="size-3.5" />
            <span className="text-xs font-medium">{AQI_BADGE[room.aqiLevel].label}</span>
          </div>
          {(() => {
            const BatIcon = getBatteryIcon(room.battery);
            return (
              <div className={`flex items-center gap-1 ${getBatteryColor(room.battery)}`}>
                <BatIcon className="size-3.5" />
                <span className="text-xs font-medium">{Math.round(room.battery)}%</span>
              </div>
            );
          })()}
        </div>

        {/* Chart */}
        <div className="mt-auto overflow-hidden rounded-xl">
          <MiniChart history={room.history} color={getChartColor(room.status)} />
        </div>

        {/* Footer: timestamp + "voir détails" */}
        <div className="mt-2 flex items-center justify-between">
          <p className="text-[10px] text-white/25">
            {room.current.timestamp.toLocaleTimeString("fr-CH", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </p>
          <span className="flex items-center gap-1 text-[11px] font-medium text-white/0 transition-all duration-300 group-hover:text-white/40">
            Détails <ArrowRight className="size-3" />
          </span>
        </div>
      </motion.div>
    </Link>
  );
}
