"use client";

import { motion } from "framer-motion";
import { SensorReading } from "@/types/sensor";

interface MiniChartProps {
  history: SensorReading[];
  color: string;
  height?: number;
}

export function MiniChart({ history, color, height = 40 }: MiniChartProps) {
  const temps = history.map((r) => r.temperature);
  const min = Math.min(...temps) - 0.5;
  const max = Math.max(...temps) + 0.5;
  const range = max - min || 1;

  const points = temps.map((t, i) => {
    const x = (i / (temps.length - 1)) * 100;
    const y = height - ((t - min) / range) * height;
    return `${x},${y}`;
  });

  const pathD = points.reduce((acc, point, i) => {
    if (i === 0) return `M ${point}`;
    return `${acc} L ${point}`;
  }, "");

  const areaD = `${pathD} L 100,${height} L 0,${height} Z`;

  return (
    <motion.svg
      viewBox={`0 0 100 ${height}`}
      className="w-full overflow-visible"
      style={{ height }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      preserveAspectRatio="none"
    >
      <defs>
        <linearGradient id={`grad-${color}`} x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor={color} stopOpacity={0.3} />
          <stop offset="100%" stopColor={color} stopOpacity={0.02} />
        </linearGradient>
      </defs>
      <motion.path
        d={areaD}
        fill={`url(#grad-${color})`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
      />
      <motion.path
        d={pathD}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
        initial={{ pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 1.5, ease: "easeOut" }}
      />
    </motion.svg>
  );
}
