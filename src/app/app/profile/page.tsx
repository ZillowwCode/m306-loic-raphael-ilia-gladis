"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  Save,
  Trash2,
  User,
  Mail,
  Building2,
  Lock,
  Loader2,
  LogOut,
  ImageIcon,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/context/AuthContext";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, signOut, refreshProfile } = useAuth();

  const [fullName, setFullName] = useState(profile?.full_name ?? "");
  const [avatarUrl, setAvatarUrl] = useState(profile?.avatar_url ?? "");
  const [buildingName, setBuildingName] = useState(
    profile?.building_name ?? "Ma Maison"
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  // Password change
  const [newPassword, setNewPassword] = useState("");
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordMsg, setPasswordMsg] = useState("");

  // Delete account
  const [confirmDelete, setConfirmDelete] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await supabase
      .from("profiles")
      .update({
        full_name: fullName || null,
        avatar_url: avatarUrl || null,
        building_name: buildingName || "Ma Maison",
        updated_at: new Date().toISOString(),
      })
      .eq("id", user!.id);

    await refreshProfile();
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handlePasswordChange = async () => {
    if (newPassword.length < 6) return;
    setPasswordLoading(true);
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    setPasswordLoading(false);
    if (error) {
      setPasswordMsg(error.message);
    } else {
      setPasswordMsg("Mot de passe modifié !");
      setNewPassword("");
    }
    setTimeout(() => setPasswordMsg(""), 3000);
  };

  const handleSignOut = async () => {
    await signOut();
    router.push("/auth/login");
    router.refresh();
  };

  const handleDeleteAccount = async () => {
    if (!confirmDelete) {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 4000);
      return;
    }
    await signOut();
    router.push("/auth/login");
    router.refresh();
  };

  if (!user || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="size-8 animate-spin text-white/30" />
      </div>
    );
  }

  return (
    <>
      <div className="mesh-gradient" />
      <div className="mesh-gradient-extra" />
      <div className="noise-overlay" />

      <div className="mx-auto min-h-screen max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
        <motion.button
          onClick={() => router.push("/app")}
          className="glass-card mb-8 flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-white/60 transition-colors hover:text-white/90"
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          whileHover={{ x: -2 }}
        >
          <ArrowLeft className="size-4" />
          Tableau de bord
        </motion.button>

        {/* Header */}
        <motion.div
          className="glass-card mb-6 overflow-hidden rounded-3xl p-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-5">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="size-20 rounded-full border-2 border-white/20 object-cover"
              />
            ) : (
              <div className="flex size-20 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-purple-600">
                <User className="size-9 text-white" />
              </div>
            )}
            <div>
              <h1 className="text-2xl font-bold text-white">
                {fullName || "Utilisateur"}
              </h1>
              <p className="text-sm text-white/40">{user.email}</p>
              <p className="mt-1 flex items-center gap-1.5 text-xs text-white/25">
                <Building2 className="size-3" />
                {buildingName}
              </p>
            </div>
          </div>
        </motion.div>

        {/* Edit profile */}
        <motion.div
          className="glass-card mb-6 rounded-3xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className="mb-5 text-lg font-bold text-white">
            Informations personnelles
          </h2>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/50">
                Nom complet
              </label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/50">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
                <input
                  type="email"
                  value={user.email ?? ""}
                  disabled
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white/40 outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/50">
                URL de l&apos;avatar
              </label>
              <div className="relative">
                <ImageIcon className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
                <input
                  type="url"
                  value={avatarUrl}
                  onChange={(e) => setAvatarUrl(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-white/50">
                Nom du bâtiment
              </label>
              <div className="relative">
                <Building2 className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
                <input
                  type="text"
                  value={buildingName}
                  onChange={(e) => setBuildingName(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
                />
              </div>
            </div>

            <button
              onClick={handleSave}
              disabled={saving}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-purple-600 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-500/25 transition-all hover:shadow-blue-500/40 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="mx-auto size-5 animate-spin" />
              ) : saved ? (
                "Enregistré !"
              ) : (
                <>
                  <Save className="mr-1.5 inline size-4" />
                  Enregistrer
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Change password */}
        <motion.div
          className="glass-card mb-6 rounded-3xl p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <h2 className="mb-5 text-lg font-bold text-white">
            Changer le mot de passe
          </h2>
          <div className="flex gap-3">
            <div className="relative flex-1">
              <Lock className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-white/25" />
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Nouveau mot de passe (min. 6 car.)"
                className="w-full rounded-xl border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-white/20 outline-none transition-colors focus:border-blue-500/50 focus:bg-white/[0.07]"
              />
            </div>
            <button
              onClick={handlePasswordChange}
              disabled={passwordLoading || newPassword.length < 6}
              className="rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/60 transition-all hover:bg-white/10 disabled:opacity-30"
            >
              {passwordLoading ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                "Modifier"
              )}
            </button>
          </div>
          {passwordMsg && (
            <motion.p
              className="mt-2 text-xs text-emerald-300"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              {passwordMsg}
            </motion.p>
          )}
        </motion.div>

        {/* Danger zone */}
        <motion.div
          className="glass-card rounded-3xl border border-red-500/10 p-6"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="mb-4 text-lg font-bold text-red-300/80">
            Zone dangereuse
          </h2>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleSignOut}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-sm font-medium text-white/50 transition-all hover:bg-white/10"
            >
              <LogOut className="size-4" />
              Se déconnecter
            </button>
            <button
              onClick={handleDeleteAccount}
              className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition-all ${
                confirmDelete
                  ? "border-red-500/50 bg-red-500/20 text-red-300"
                  : "border-red-500/20 bg-red-500/5 text-red-400/60 hover:bg-red-500/10"
              }`}
            >
              <Trash2 className="size-4" />
              {confirmDelete ? "Confirmer la suppression" : "Supprimer le compte"}
            </button>
          </div>
        </motion.div>
      </div>
    </>
  );
}
