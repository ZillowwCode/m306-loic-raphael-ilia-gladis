"use client";

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  icon: LucideIcon;
  label: string;
  value: string;
  sub?: string;
  color: string;
  delay?: number;
}

export function StatCard({ icon: Icon, label, value, sub, color, delay = 0 }: StatCardProps) {
  return (
    <motion.div
      className="glass-card flex items-center gap-4 rounded-2xl p-4"
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${color}`}>
        <Icon className="size-5 text-white" />
      </div>
      <div className="min-w-0">
        <p className="text-xs text-white/40">{label}</p>
        <p className="truncate text-lg font-bold text-white">{value}</p>
        {sub && <p className="text-[11px] text-white/30">{sub}</p>}
      </div>
    </motion.div>
  );
}
