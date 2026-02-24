import { supabase } from "./supabase";
import type { RoomConfig } from "@/types/sensor";

export interface DbIcon {
  id: string;
  label: string;
  display_order: number;
}

export interface DbFloor {
  id: number;
  name: string;
  display_order: number;
}

export interface DbRoom {
  id: string;
  number: number;
  name: string;
  icon_id: string;
  floor_id: number;
  base_temp: number;
  base_humidity: number;
  variance: number;
  is_default: boolean;
  user_id: string | null;
}

export interface DbStatus {
  id: string;
  label: string;
  color_class: string;
  dot_color_class: string;
}

export interface DbTrend {
  id: string;
  label: string;
  icon_name: string;
  color_class: string;
}

export interface DbWizardStep {
  id: string;
  title: string;
  description: string;
  icon_name: string;
  duration_ms: number;
  step_order: number;
}

export interface DbAppSetting {
  key: string;
  value: string;
  description: string | null;
}

// --- Fetch functions ---

export async function fetchIcons(): Promise<DbIcon[]> {
  const { data, error } = await supabase
    .from("icons")
    .select("*")
    .order("display_order");
  if (error) throw error;
  return data;
}

export async function fetchFloors(): Promise<DbFloor[]> {
  const { data, error } = await supabase
    .from("floors")
    .select("*")
    .order("display_order");
  if (error) throw error;
  return data;
}

export async function fetchRooms(userId?: string): Promise<DbRoom[]> {
  let query = supabase.from("rooms").select("*");
  if (userId) {
    query = query.eq("user_id", userId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data;
}

export async function fetchStatuses(): Promise<DbStatus[]> {
  const { data, error } = await supabase.from("statuses").select("*");
  if (error) throw error;
  return data;
}

export async function fetchTrends(): Promise<DbTrend[]> {
  const { data, error } = await supabase.from("trends").select("*");
  if (error) throw error;
  return data;
}

export async function fetchWizardSteps(): Promise<DbWizardStep[]> {
  const { data, error } = await supabase
    .from("wizard_steps")
    .select("*")
    .order("step_order");
  if (error) throw error;
  return data;
}

export async function fetchAppSettings(): Promise<Record<string, string>> {
  const { data, error } = await supabase.from("app_settings").select("*");
  if (error) throw error;
  return Object.fromEntries(data.map((s: DbAppSetting) => [s.key, s.value]));
}

// --- Room CRUD ---

export async function insertRoom(
  room: Omit<DbRoom, "is_default" | "user_id">,
  userId: string
): Promise<DbRoom> {
  const { data, error } = await supabase
    .from("rooms")
    .insert({ ...room, is_default: false, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDbRoom(
  id: string,
  updates: Partial<Omit<DbRoom, "id">>
): Promise<DbRoom> {
  const { data, error } = await supabase
    .from("rooms")
    .update(updates)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDbRoom(id: string): Promise<void> {
  const { error } = await supabase.from("rooms").delete().eq("id", id);
  if (error) throw error;
}

export async function resetRoomsToDefaults(
  userId: string
): Promise<DbRoom[]> {
  await supabase.from("rooms").delete().eq("user_id", userId);

  await supabase.rpc("copy_default_rooms", { p_user_id: userId });

  const { data, error } = await supabase
    .from("rooms")
    .select("*")
    .eq("user_id", userId);
  if (error) throw error;
  return data;
}

// --- Helpers ---

export function dbRoomToConfig(
  room: DbRoom,
  floors: DbFloor[]
): RoomConfig {
  const floor = floors.find((f) => f.id === room.floor_id);
  return {
    id: room.id,
    number: room.number,
    name: room.name,
    icon: room.icon_id,
    floor: floor?.name ?? "Inconnu",
    baseTemp: room.base_temp,
    baseHumidity: room.base_humidity,
    variance: room.variance,
  };
}

export function configToDbRoom(
  config: RoomConfig,
  floors: DbFloor[]
): Omit<DbRoom, "is_default" | "user_id"> {
  const floor = floors.find((f) => f.name === config.floor);
  return {
    id: config.id,
    number: config.number,
    name: config.name,
    icon_id: config.icon,
    floor_id: floor?.id ?? 1,
    base_temp: config.baseTemp,
    base_humidity: config.baseHumidity,
    variance: config.variance,
  };
}
