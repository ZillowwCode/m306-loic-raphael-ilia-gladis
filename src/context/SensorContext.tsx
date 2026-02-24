"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  type ReactNode,
} from "react";
import type { Room, SensorReading, RoomConfig, AqiLevel } from "@/types/sensor";
import {
  fetchRooms,
  fetchFloors,
  insertRoom,
  updateDbRoom,
  deleteDbRoom,
  resetRoomsToDefaults,
  dbRoomToConfig,
  configToDbRoom,
  type DbFloor,
} from "@/lib/db";
import { useAuth } from "@/context/AuthContext";

const HISTORY_LENGTH = 60;
const UPDATE_INTERVAL = 3000;

function generateReading(
  config: RoomConfig,
  previous?: SensorReading
): SensorReading {
  const timeOfDay = new Date().getHours();
  const nightOffset = timeOfDay >= 22 || timeOfDay < 6 ? -1.5 : 0;
  const afternoonOffset = timeOfDay >= 12 && timeOfDay < 16 ? 1.0 : 0;

  const drift = (Math.random() - 0.5) * config.variance;
  const prevTemp = previous?.temperature ?? config.baseTemp;
  const smoothing = 0.7;
  const temperature = Number(
    (
      prevTemp * smoothing +
      (config.baseTemp + nightOffset + afternoonOffset + drift) *
        (1 - smoothing)
    ).toFixed(1)
  );

  const humDrift = (Math.random() - 0.5) * config.variance * 3;
  const prevHum = previous?.humidity ?? config.baseHumidity;
  const humidity = Math.round(
    Math.min(
      95,
      Math.max(
        20,
        prevHum * smoothing + (config.baseHumidity + humDrift) * (1 - smoothing)
      )
    )
  );

  const baseCo2 = 450 + config.baseTemp * 15;
  const prevCo2 = previous?.co2 ?? baseCo2;
  const co2 = Math.round(
    Math.min(2000, Math.max(350, prevCo2 * smoothing + (baseCo2 + (Math.random() - 0.5) * 80) * (1 - smoothing)))
  );

  const baseVoc = 30 + config.variance * 20;
  const prevVoc = previous?.voc ?? baseVoc;
  const voc = Math.round(
    Math.min(500, Math.max(0, prevVoc * smoothing + (baseVoc + (Math.random() - 0.5) * 25) * (1 - smoothing)))
  );

  const basePm25 = 5 + config.variance * 4;
  const prevPm25 = previous?.pm25 ?? basePm25;
  const pm25 = Number(
    Math.min(100, Math.max(0, prevPm25 * smoothing + (basePm25 + (Math.random() - 0.5) * 6) * (1 - smoothing))).toFixed(1)
  );

  const aqi = Math.round(Math.min(500, Math.max(0,
    (co2 - 400) / 10 + voc * 0.3 + pm25 * 2
  )));

  return { temperature, humidity, co2, voc, pm25, aqi, timestamp: new Date() };
}

function getAqiLevel(aqi: number): AqiLevel {
  if (aqi <= 50) return "good";
  if (aqi <= 100) return "moderate";
  if (aqi <= 200) return "unhealthy";
  return "hazardous";
}

function getStatus(temp: number, config: RoomConfig): Room["status"] {
  const diff = Math.abs(temp - config.baseTemp);
  if (diff > config.variance * 3) return "critical";
  if (diff > config.variance * 2) return "warning";
  return "normal";
}

function getTrend(history: SensorReading[]): Room["trend"] {
  if (history.length < 3) return "stable";
  const recent = history.slice(-5);
  const first = recent[0].temperature;
  const last = recent[recent.length - 1].temperature;
  const diff = last - first;
  if (diff > 0.3) return "rising";
  if (diff < -0.3) return "falling";
  return "stable";
}

function buildRoomFromConfig(config: RoomConfig): Room {
  const history: SensorReading[] = [];
  let prev: SensorReading | undefined;
  for (let i = 0; i < HISTORY_LENGTH; i++) {
    const reading = generateReading(config, prev);
    reading.timestamp = new Date(
      Date.now() - (HISTORY_LENGTH - i) * UPDATE_INTERVAL
    );
    history.push(reading);
    prev = reading;
  }
  const current = history[history.length - 1];
  const battery = Math.round(40 + Math.random() * 60);
  return {
    id: config.id,
    number: config.number,
    name: config.name,
    icon: config.icon,
    floor: config.floor,
    current,
    history,
    status: getStatus(current.temperature, config),
    trend: getTrend(history),
    battery,
    aqiLevel: getAqiLevel(current.aqi),
  };
}

interface SensorContextValue {
  rooms: Room[];
  configs: RoomConfig[];
  getRoom: (id: string) => Room | undefined;
  addRoom: (config: RoomConfig) => void;
  updateRoom: (id: string, updates: Partial<Omit<RoomConfig, "id">>) => void;
  deleteRoom: (id: string) => void;
  resetToDefaults: () => void;
}

const SensorContext = createContext<SensorContextValue>({
  rooms: [],
  configs: [],
  getRoom: () => undefined,
  addRoom: () => {},
  updateRoom: () => {},
  deleteRoom: () => {},
  resetToDefaults: () => {},
});

export function SensorProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const initialized = useRef(false);
  const floorsRef = useRef<DbFloor[]>([]);
  const userIdRef = useRef<string | null>(null);
  const [configs, setConfigs] = useState<RoomConfig[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);

  useEffect(() => {
    if (!user) {
      if (initialized.current) {
        initialized.current = false;
        userIdRef.current = null;
        setConfigs([]);
        setRooms([]);
      }
      return;
    }

    if (userIdRef.current === user.id) return;
    userIdRef.current = user.id;
    initialized.current = true;

    Promise.all([fetchRooms(user.id), fetchFloors()]).then(
      ([dbRooms, dbFloors]) => {
        floorsRef.current = dbFloors;
        const loaded = dbRooms.map((r) => dbRoomToConfig(r, dbFloors));
        setConfigs(loaded);
        const built = loaded.map(buildRoomFromConfig);
        if (built.length > 5) {
          const victim = Math.floor(Math.random() * built.length);
          built[victim] = { ...built[victim], battery: Math.round(3 + Math.random() * 9) };
        }
        setRooms(built);
      }
    );
  }, [user]);

  useEffect(() => {
    if (!initialized.current || !configs.length) return;
    const interval = setInterval(() => {
      setRooms((prev) =>
        prev.map((room) => {
          const config = configs.find((c) => c.id === room.id);
          if (!config) return room;
          const newReading = generateReading(config, room.current);
          const history = [
            ...room.history.slice(-(HISTORY_LENGTH - 1)),
            newReading,
          ];
          const batteryDrain = Math.random() < 0.1 ? 0.1 : 0;
          return {
            ...room,
            current: newReading,
            history,
            status: getStatus(newReading.temperature, config),
            trend: getTrend(history),
            battery: Math.max(0, Number((room.battery - batteryDrain).toFixed(1))),
            aqiLevel: getAqiLevel(newReading.aqi),
          };
        })
      );
    }, UPDATE_INTERVAL);
    return () => clearInterval(interval);
  }, [configs]);

  const getRoom = useCallback(
    (id: string) => rooms.find((r) => r.id === id),
    [rooms]
  );

  const addRoom = useCallback(
    (config: RoomConfig) => {
      setConfigs((prev) => [...prev, config]);
      setRooms((prev) => [...prev, buildRoomFromConfig(config)]);

      if (userIdRef.current) {
        const dbRoom = configToDbRoom(config, floorsRef.current);
        insertRoom(dbRoom, userIdRef.current).catch(console.error);
      }
    },
    []
  );

  const updateRoom = useCallback(
    (id: string, updates: Partial<Omit<RoomConfig, "id">>) => {
      setConfigs((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...updates } : c))
      );
      setRooms((prev) =>
        prev.map((room) => {
          if (room.id !== id) return room;
          return { ...room, ...updates };
        })
      );

      const dbUpdates: Record<string, unknown> = {};
      if (updates.name !== undefined) dbUpdates.name = updates.name;
      if (updates.number !== undefined) dbUpdates.number = updates.number;
      if (updates.icon !== undefined) dbUpdates.icon_id = updates.icon;
      if (updates.floor !== undefined) {
        const floor = floorsRef.current.find((f) => f.name === updates.floor);
        if (floor) dbUpdates.floor_id = floor.id;
      }
      if (updates.baseTemp !== undefined)
        dbUpdates.base_temp = updates.baseTemp;
      if (updates.baseHumidity !== undefined)
        dbUpdates.base_humidity = updates.baseHumidity;
      if (updates.variance !== undefined) dbUpdates.variance = updates.variance;

      updateDbRoom(id, dbUpdates).catch(console.error);
    },
    []
  );

  const deleteRoom = useCallback((id: string) => {
    setConfigs((prev) => prev.filter((c) => c.id !== id));
    setRooms((prev) => prev.filter((r) => r.id !== id));
    deleteDbRoom(id).catch(console.error);
  }, []);

  const resetToDefaults = useCallback(() => {
    if (!userIdRef.current) return;
    const uid = userIdRef.current;

    resetRoomsToDefaults(uid).then((dbRooms) => {
      const loaded = dbRooms.map((r) =>
        dbRoomToConfig(r, floorsRef.current)
      );
      setConfigs(loaded);
      setRooms(loaded.map(buildRoomFromConfig));
    });
  }, []);

  return (
    <SensorContext.Provider
      value={{
        rooms,
        configs,
        getRoom,
        addRoom,
        updateRoom,
        deleteRoom,
        resetToDefaults,
      }}
    >
      {children}
    </SensorContext.Provider>
  );
}

export function useSensors() {
  return useContext(SensorContext);
}
