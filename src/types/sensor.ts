export interface SensorReading {
  temperature: number;
  humidity: number;
  co2: number;
  voc: number;
  pm25: number;
  aqi: number;
  timestamp: Date;
}

export type AqiLevel = "good" | "moderate" | "unhealthy" | "hazardous";

export interface Room {
  id: string;
  number: number;
  name: string;
  icon: string;
  floor: string;
  current: SensorReading;
  history: SensorReading[];
  status: "normal" | "warning" | "critical";
  trend: "rising" | "falling" | "stable";
  battery: number;
  aqiLevel: AqiLevel;
}

export interface RoomConfig {
  id: string;
  number: number;
  name: string;
  icon: string;
  floor: string;
  baseTemp: number;
  baseHumidity: number;
  variance: number;
}

// Ces données sont désormais chargées depuis Supabase via le RefDataContext.
// Les types restent ici pour la compatibilité.
