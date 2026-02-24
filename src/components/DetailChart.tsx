"use client";

import { motion } from "framer-motion";
import { SensorReading } from "@/types/sensor";

interface DetailChartProps {
  history: SensorReading[];
  dataKey: "temperature" | "humidity" | "co2" | "voc" | "pm25" | "aqi";
  color: string;
  gradientId: string;
  unit: string;
  label: string;
}

export function DetailChart({ history, dataKey, color, gradientId, unit, label }: DetailChartProps) {
  const values = history.map((r) => r[dataKey]) as number[];
  const min = Math.min(...values);
  const max = Math.max(...values);
  const padding = (max - min) * 0.15 || 1;
  const yMin = min - padding;
  const yMax = max + padding;
  const range = yMax - yMin;

  const chartW = 500;
  const chartH = 180;
  const marginL = 45;
  const marginR = 10;
  const marginT = 10;
  const marginB = 30;
  const plotW = chartW - marginL - marginR;
  const plotH = chartH - marginT - marginB;

  const points = values.map((v, i) => ({
    x: marginL + (i / (values.length - 1)) * plotW,
    y: marginT + plotH - ((v - yMin) / range) * plotH,
  }));

  const pathD = points.reduce((acc, p, i) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = points[i - 1];
    const cpx1 = prev.x + (p.x - prev.x) * 0.4;
    const cpx2 = p.x - (p.x - prev.x) * 0.4;
    return `${acc} C ${cpx1},${prev.y} ${cpx2},${p.y} ${p.x},${p.y}`;
  }, "");

  const areaD = `${pathD} L ${points[points.length - 1].x},${marginT + plotH} L ${points[0].x},${marginT + plotH} Z`;

  const gridLines = 5;
  const yTicks = Array.from({ length: gridLines }, (_, i) => {
    const val = yMin + (range / (gridLines - 1)) * i;
    const y = marginT + plotH - ((val - yMin) / range) * plotH;
    const intKeys = ["humidity", "co2", "voc", "aqi"];
    return { val: intKeys.includes(dataKey) ? Math.round(val).toString() : val.toFixed(1), y };
  });

  const timeLabels = [0, Math.floor(history.length / 2), history.length - 1]
    .filter((i) => history[i])
    .map((i) => ({
      x: marginL + (i / (values.length - 1)) * plotW,
      label: history[i].timestamp.toLocaleTimeString("fr-CH", { hour: "2-digit", minute: "2-digit" }),
    }));

  return (
    <motion.div
      className="glass-card overflow-hidden rounded-2xl p-5"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-3 flex items-center justify-between">
        <h3 className="text-sm font-semibold text-white/70">{label}</h3>
        <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-xs text-white/40">
          {history.length} points
        </span>
      </div>

      <svg viewBox={`0 0 ${chartW} ${chartH}`} className="w-full" preserveAspectRatio="xMidYMid meet">
        <defs>
          <linearGradient id={gradientId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={color} stopOpacity={0.25} />
            <stop offset="100%" stopColor={color} stopOpacity={0.02} />
          </linearGradient>
        </defs>

        {yTicks.map((tick, i) => (
          <g key={i}>
            <line
              x1={marginL}
              y1={tick.y}
              x2={chartW - marginR}
              y2={tick.y}
              stroke="rgba(255,255,255,0.06)"
              strokeDasharray="4 4"
            />
            <text x={marginL - 8} y={tick.y + 4} textAnchor="end" fill="rgba(255,255,255,0.25)" fontSize={10}>
              {tick.val}{unit}
            </text>
          </g>
        ))}

        {timeLabels.map((t, i) => (
          <text key={i} x={t.x} y={chartH - 5} textAnchor="middle" fill="rgba(255,255,255,0.25)" fontSize={10}>
            {t.label}
          </text>
        ))}

        <motion.path
          d={areaD}
          fill={`url(#${gradientId})`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
        />

        <motion.path
          d={pathD}
          fill="none"
          stroke={color}
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.5, ease: "easeOut" }}
        />

        {points.length > 0 && (
          <motion.circle
            cx={points[points.length - 1].x}
            cy={points[points.length - 1].y}
            r={4}
            fill={color}
            initial={{ scale: 0 }}
            animate={{ scale: [1, 1.4, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
          />
        )}
      </svg>
    </motion.div>
  );
}
