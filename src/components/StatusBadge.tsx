"use client";

import { motion } from "framer-motion";
import type { Room } from "@/types/sensor";
import { useRefData } from "@/context/RefDataContext";

const FALLBACK_STATUS: Record<string, { label: string; color_class: string; dot_color_class: string }> = {
  normal: { label: "Normal", color_class: "bg-emerald-500/20 text-emerald-300 border-emerald-500/30", dot_color_class: "bg-emerald-400" },
  warning: { label: "Attention", color_class: "bg-amber-500/20 text-amber-300 border-amber-500/30", dot_color_class: "bg-amber-400" },
  critical: { label: "Critique", color_class: "bg-red-500/20 text-red-300 border-red-500/30", dot_color_class: "bg-red-400" },
};

export function StatusBadge({ status }: { status: Room["status"] }) {
  const { statuses } = useRefData();
  const config = statuses[status] ?? FALLBACK_STATUS[status];

  return (
    <motion.span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${config.color_class}`}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 500, damping: 30 }}
    >
      <motion.span
        className={`size-1.5 rounded-full ${config.dot_color_class}`}
        animate={status !== "normal" ? { opacity: [1, 0.3, 1] } : {}}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
      {config.label}
    </motion.span>
  );
}
