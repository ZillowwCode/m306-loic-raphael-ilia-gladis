"use client";

import Link from "next/link";
import { useSensors } from "@/context/SensorContext";
import { useRefData } from "@/context/RefDataContext";
import { Header } from "@/components/Header";
import { RoomCard } from "@/components/RoomCard";
import { motion, AnimatePresence } from "framer-motion";
import { BatteryWarning, ArrowRight } from "lucide-react";

const LOW_BATTERY_THRESHOLD = 15;

export default function Home() {
  const { rooms } = useSensors();
  const { appSettings } = useRefData();

  const lowBatteryRooms = rooms.filter((r) => r.battery <= LOW_BATTERY_THRESHOLD);

  return (
    <>
      <div className="mesh-gradient" />
      <div className="mesh-gradient-extra" />
      <div className="noise-overlay" />

      <div className="mx-auto min-h-screen max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <Header rooms={rooms} />

        {/* Low battery banner */}
        <AnimatePresence>
          {lowBatteryRooms.length > 0 && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: "auto" }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="mb-6"
            >
              <div className="overflow-hidden rounded-2xl border border-red-500/20 bg-gradient-to-r from-red-500/10 via-orange-500/10 to-red-500/10 p-4">
                <div className="flex items-start gap-3">
                  <motion.div
                    className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-red-500/20"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <BatteryWarning className="size-5 text-red-400" />
                  </motion.div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-red-300">
                      Batterie faible — {lowBatteryRooms.length === 1 ? "1 capteur nécessite" : `${lowBatteryRooms.length} capteurs nécessitent`} un remplacement de pile
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {lowBatteryRooms.map((r) => (
                        <Link
                          key={r.id}
                          href={`/app/room/${r.id}`}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-300 transition-colors hover:bg-red-500/20"
                        >
                          <span>{r.name}</span>
                          <span className="font-mono text-red-400">{Math.round(r.battery)}%</span>
                          <ArrowRight className="size-3" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {rooms.length === 0 ? (
          <motion.div
            className="flex items-center justify-center py-32"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div className="flex flex-col items-center gap-4">
              <motion.div
                className="size-8 rounded-full border-2 border-white/20 border-t-white/80"
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
              />
              <p className="text-sm text-white/40">Connexion aux capteurs...</p>
            </div>
          </motion.div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {rooms.map((room, i) => (
              <RoomCard key={room.id} room={room} index={i} />
            ))}
          </div>
        )}

        <motion.footer
          className="mt-12 border-t border-white/5 pb-6 pt-6 text-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p className="text-xs text-white/20">
            {appSettings.footer_home ?? "M306 — EPAI Fribourg • Simulation de capteurs IoT • Données actualisées toutes les 3s"}
          </p>
        </motion.footer>
      </div>
    </>
  );
}
