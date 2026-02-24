"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, Thermometer, Wifi, Settings, User, LogOut, Leaf } from "lucide-react";
import type { Room } from "@/types/sensor";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";

export function Header({ rooms }: { rooms: Room[] }) {
  const { user, profile, signOut } = useAuth();
  const router = useRouter();

  const avgTemp =
    rooms.length > 0
      ? (rooms.reduce((sum, r) => sum + r.current.temperature, 0) / rooms.length).toFixed(1)
      : "--";

  const avgHumidity =
    rooms.length > 0
      ? Math.round(rooms.reduce((sum, r) => sum + r.current.humidity, 0) / rooms.length)
      : "--";

  const avgAqi =
    rooms.length > 0
      ? Math.round(rooms.reduce((sum, r) => sum + r.current.aqi, 0) / rooms.length)
      : 0;

  const aqiColor = avgAqi <= 50 ? "text-emerald-400" : avgAqi <= 100 ? "text-amber-400" : avgAqi <= 200 ? "text-orange-400" : "text-red-400";
  const aqiLabel = avgAqi <= 50 ? "Bon" : avgAqi <= 100 ? "Modéré" : avgAqi <= 200 ? "Mauvais" : "Danger";

  const warnings = rooms.filter((r) => r.status !== "normal").length;

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
    router.refresh();
  };

  return (
    <motion.header
      className="mb-10"
      initial={{ opacity: 0, y: -20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
    >
      <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <motion.div
            className="mb-3 flex items-center gap-2"
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg shadow-blue-500/25">
              <Thermometer className="size-4 text-white" />
            </div>
            <span className="text-sm font-medium uppercase tracking-widest text-white/40">
              Monitoring
            </span>
            {profile?.building_name && (
              <span className="rounded-lg bg-white/5 px-2 py-0.5 text-xs text-white/25">
                {profile.building_name}
              </span>
            )}
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Tableau de bord
          </h1>
          <p className="mt-1 text-white/40">
            Surveillance en temps réel de la température et l&apos;humidité
          </p>
        </div>

        <motion.div
          className="flex items-center gap-3"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          <div className="glass-card flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <Thermometer className="size-4 text-emerald-400" />
            <div>
              <p className="text-xs text-white/40">Moy. temp.</p>
              <p className="text-sm font-semibold text-white">{avgTemp}°C</p>
            </div>
          </div>
          <div className="glass-card flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <Activity className="size-4 text-blue-400" />
            <div>
              <p className="text-xs text-white/40">Moy. humidité</p>
              <p className="text-sm font-semibold text-white">{avgHumidity}%</p>
            </div>
          </div>
          <div className="glass-card flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <Leaf className={`size-4 ${aqiColor}`} />
            <div>
              <p className="text-xs text-white/40">Air</p>
              <p className={`text-sm font-semibold ${aqiColor}`}>{aqiLabel}</p>
            </div>
          </div>
          <div className="glass-card flex items-center gap-2 rounded-2xl px-4 py-2.5">
            <Wifi className="size-4 text-purple-400" />
            <div>
              <p className="text-xs text-white/40">Capteurs</p>
              <p className="text-sm font-semibold text-white">
                {rooms.length}
                {warnings > 0 && (
                  <span className="ml-1 text-xs text-amber-400">({warnings} alertes)</span>
                )}
              </p>
            </div>
          </div>
          <Link
            href="/app/settings"
            className="glass-card flex size-[42px] items-center justify-center rounded-2xl text-white/40 transition-colors hover:text-white/80"
          >
            <Settings className="size-5" />
          </Link>

          {/* User menu */}
          <Link
            href="/app/profile"
            className="glass-card flex size-[42px] items-center justify-center rounded-2xl text-white/40 transition-colors hover:text-white/80"
            title={profile?.full_name ?? user?.email ?? "Profil"}
          >
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt=""
                className="size-7 rounded-full object-cover"
              />
            ) : (
              <User className="size-5" />
            )}
          </Link>
          <button
            onClick={handleSignOut}
            className="glass-card flex size-[42px] items-center justify-center rounded-2xl text-white/40 transition-colors hover:text-red-400"
            title="Se déconnecter"
          >
            <LogOut className="size-5" />
          </button>
        </motion.div>
      </div>
    </motion.header>
  );
}
