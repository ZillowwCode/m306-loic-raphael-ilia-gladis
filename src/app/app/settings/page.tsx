"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Plus,
  Settings,
  Pencil,
  RotateCcw,
  Wifi,
} from "lucide-react";
import { useSensors } from "@/context/SensorContext";
import { useRefData } from "@/context/RefDataContext";
import { RoomIcon } from "@/components/RoomIcon";
import { AddRoomWizard } from "@/components/AddRoomWizard";
import { EditRoomModal } from "@/components/EditRoomModal";
import type { RoomConfig } from "@/types/sensor";

export default function SettingsPage() {
  const router = useRouter();
  const { configs, rooms, resetToDefaults } = useSensors();
  const { appSettings } = useRefData();
  const [showWizard, setShowWizard] = useState(false);
  const [editingRoom, setEditingRoom] = useState<RoomConfig | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleReset = () => {
    if (!confirmReset) {
      setConfirmReset(true);
      setTimeout(() => setConfirmReset(false), 3000);
      return;
    }
    resetToDefaults();
    setConfirmReset(false);
  };

  return (
    <>
      <div className="mesh-gradient" />
      <div className="mesh-gradient-extra" />
      <div className="noise-overlay" />

      <div className="mx-auto min-h-screen max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <motion.button
            onClick={() => router.push("/app")}
            className="glass-card mb-6 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-white/60 transition-colors hover:text-white/90"
            whileHover={{ x: -2 }}
          >
            <ArrowLeft className="size-4" />
            Tableau de bord
          </motion.button>

          <div className="flex items-end justify-between">
            <div>
              <div className="mb-3 flex items-center gap-2">
                <div className="flex size-8 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-lg shadow-purple-500/25">
                  <Settings className="size-4 text-white" />
                </div>
                <span className="text-sm font-medium uppercase tracking-widest text-white/40">
                  Configuration
                </span>
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
                Paramètres
              </h1>
              <p className="mt-1 text-white/40">
                Gérer les pièces et capteurs du système
              </p>
            </div>

            <div className="flex gap-3">
              <button
                onClick={handleReset}
                className={`glass-card flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-medium transition-all ${
                  confirmReset
                    ? "border-amber-500/30 !bg-amber-500/10 text-amber-300"
                    : "text-white/40 hover:text-white/70"
                }`}
              >
                <RotateCcw className="size-4" />
                {confirmReset ? "Confirmer le reset" : "Reset"}
              </button>
              <button
                onClick={() => setShowWizard(true)}
                className="flex items-center gap-2 rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40"
              >
                <Plus className="size-4" />
                Ajouter une pièce
              </button>
            </div>
          </div>
        </motion.div>

        {/* Room list */}
        <div className="space-y-3">
          <AnimatePresence>
            {configs.map((config, i) => {
              const room = rooms.find((r) => r.id === config.id);
              return (
                <motion.div
                  key={config.id}
                  className="glass-card group flex items-center gap-4 rounded-2xl p-4 transition-colors"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0, marginBottom: 0, padding: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  layout
                >
                  <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-white/10">
                    <RoomIcon icon={config.icon} className="size-6 text-white/70" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate font-semibold text-white/90">{config.name}</h3>
                      <span className="shrink-0 font-mono text-xs text-white/20">
                        #{String(config.number).padStart(3, "0")}
                      </span>
                    </div>
                    <p className="text-xs text-white/40">{config.floor}</p>
                  </div>

                  {room && (
                    <div className="hidden items-center gap-6 sm:flex">
                      <div className="text-right">
                        <p className="text-sm font-bold text-white/80">{room.current.temperature}°C</p>
                        <p className="text-xs text-white/30">{room.current.humidity}% hum.</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Wifi className={`size-3.5 ${room.status === "normal" ? "text-emerald-400" : "text-amber-400"}`} />
                        <span className="text-xs text-white/30">Connecté</span>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => setEditingRoom(config)}
                    className="flex size-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-white/30 transition-all hover:bg-white/10 hover:text-white/70"
                  >
                    <Pencil className="size-4" />
                  </button>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {configs.length === 0 && (
          <motion.div
            className="flex flex-col items-center gap-4 py-20 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex size-16 items-center justify-center rounded-full bg-white/5">
              <Settings className="size-7 text-white/20" />
            </div>
            <p className="text-white/40">Aucune pièce configurée</p>
            <button
              onClick={() => setShowWizard(true)}
              className="rounded-2xl bg-gradient-to-r from-blue-600 to-purple-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg"
            >
              <Plus className="mr-1 inline size-4" />
              Ajouter votre première pièce
            </button>
          </motion.div>
        )}

        {/* Footer */}
        <motion.footer
          className="mt-12 border-t border-white/5 pb-6 pt-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <p className="text-xs text-white/20">
            {(appSettings.footer_settings ?? "M306 — EPAI Fribourg • {count} pièce(s) configurée(s) • Données persistées en localStorage").replace("{count}", String(configs.length))}
          </p>
        </motion.footer>
      </div>

      {/* Modals */}
      <AnimatePresence>
        {showWizard && <AddRoomWizard onClose={() => setShowWizard(false)} />}
      </AnimatePresence>
      <AnimatePresence>
        {editingRoom && <EditRoomModal config={editingRoom} onClose={() => setEditingRoom(null)} />}
      </AnimatePresence>
    </>
  );
}
