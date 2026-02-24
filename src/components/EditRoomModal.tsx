"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { RoomIcon } from "./RoomIcon";
import type { RoomConfig } from "@/types/sensor";
import { useSensors } from "@/context/SensorContext";
import { useRefData } from "@/context/RefDataContext";

interface EditRoomModalProps {
  config: RoomConfig;
  onClose: () => void;
}

export function EditRoomModal({ config, onClose }: EditRoomModalProps) {
  const { updateRoom, deleteRoom } = useSensors();
  const { icons, floors } = useRefData();
  const [name, setName] = useState(config.name);
  const [number, setNumber] = useState(config.number);
  const [icon, setIcon] = useState(config.icon);
  const [floor, setFloor] = useState(config.floor);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = () => {
    updateRoom(config.id, { name, number, icon, floor });
    onClose();
  };

  const handleDelete = () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    deleteRoom(config.id);
    onClose();
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <motion.div
        className="glass-card relative mx-4 w-full max-w-lg overflow-hidden rounded-3xl p-6"
        initial={{ scale: 0.9, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.9, y: 30 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
      >
        <h2 className="mb-5 text-lg font-bold text-white">Modifier la pièce</h2>

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Nom</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Numéro</label>
            <input
              type="number"
              value={number}
              onChange={(e) => setNumber(parseInt(e.target.value) || 0)}
              className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Étage</label>
            <div className="flex flex-wrap gap-2">
              {floors.map((f) => (
                <button
                  key={f.id}
                  onClick={() => setFloor(f.name)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                    floor === f.name
                      ? "border-blue-500/50 bg-blue-500/20 text-blue-300"
                      : "border-white/10 bg-white/5 text-white/40 hover:bg-white/10"
                  }`}
                >
                  {f.name}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-medium text-white/50">Icône</label>
            <div className="grid grid-cols-6 gap-2">
              {icons.map((ic) => (
                <button
                  key={ic.id}
                  onClick={() => setIcon(ic.id)}
                  title={ic.label}
                  className={`flex flex-col items-center gap-1 rounded-xl border p-2.5 transition-all ${
                    icon === ic.id
                      ? "border-blue-500/50 bg-blue-500/20"
                      : "border-white/10 bg-white/5 hover:bg-white/10"
                  }`}
                >
                  <RoomIcon icon={ic.id} className={`size-5 ${icon === ic.id ? "text-blue-300" : "text-white/40"}`} />
                  <span className={`text-[9px] ${icon === ic.id ? "text-blue-300" : "text-white/25"}`}>{ic.label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 flex gap-3">
          <button
            onClick={onClose}
            className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/50 transition-colors hover:bg-white/10"
          >
            <ArrowLeft className="mr-1 inline size-4" />
            Retour
          </button>
          <button
            onClick={handleDelete}
            className={`rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
              confirmDelete
                ? "border-red-500/50 bg-red-500/20 text-red-300"
                : "border-white/10 bg-white/5 text-red-400/60 hover:bg-red-500/10"
            }`}
          >
            <Trash2 className="mr-1 inline size-4" />
            {confirmDelete ? "Confirmer" : "Supprimer"}
          </button>
          <button
            onClick={handleSave}
            disabled={!name.trim()}
            className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 disabled:opacity-30"
          >
            <Save className="mr-1 inline size-4" />
            Enregistrer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
