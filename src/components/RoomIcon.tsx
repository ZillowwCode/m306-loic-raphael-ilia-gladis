"use client";

import {
  Sofa,
  ChefHat,
  BedDouble,
  BedSingle,
  Bath,
  Monitor,
  Car,
  Wine,
  Thermometer,
  Warehouse,
  TreePine,
  Dumbbell,
  Shirt,
} from "lucide-react";

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  sofa: Sofa,
  "chef-hat": ChefHat,
  "bed-double": BedDouble,
  "bed-single": BedSingle,
  bath: Bath,
  monitor: Monitor,
  car: Car,
  wine: Wine,
  warehouse: Warehouse,
  "tree-pine": TreePine,
  dumbbell: Dumbbell,
  shirt: Shirt,
};

export function RoomIcon({ icon, className }: { icon: string; className?: string }) {
  const Icon = iconMap[icon] ?? Thermometer;
  return <Icon className={className} />;
}

export { iconMap };
