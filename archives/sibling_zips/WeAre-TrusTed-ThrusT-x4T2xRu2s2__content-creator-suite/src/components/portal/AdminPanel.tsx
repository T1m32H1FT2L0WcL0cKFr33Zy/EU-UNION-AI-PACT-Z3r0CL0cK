import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Lock, LogOut, Save } from "lucide-react";

interface AdminPanelProps {
  onLogin: (b: boolean) => void;
  isLoggedIn: boolean;
  onSave: () => void;
  saving: boolean;
}

const AdminPanel: React.FC<AdminPanelProps> = ({
  onLogin,
  isLoggedIn,
  onSave,
  saving,
}) => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [showLogin, setShowLogin] = useState(false);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (username === "HOLYSACREDSEE" && password === "SACREDHOLYSEE") {
      onLogin(true);
      setShowLogin(false);
      setError("");
    } else {
      setError("Ungültige Zugangsdaten");
    }
  };

  return (
    <div className="fixed top-4 right-4 z-[1000]">
      {!isLoggedIn ? (
        <>
          <button
            onClick={() => setShowLogin((s) => !s)}
            className="p-2 bg-gold/10 border border-gold/30 rounded-full text-gold hover:bg-gold/20 transition-all duration-300"
            title="Admin Login"
            type="button"
          >
            <Lock className="w-5 h-5" />
          </button>
          <AnimatePresence>
            {showLogin && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, x: 20 }}
                animate={{ opacity: 1, scale: 1, x: 0 }}
                exit={{ opacity: 0, scale: 0.9, x: 20 }}
                className="absolute top-12 right-0 w-64 p-4 bg-background border border-gold/30 rounded-xl shadow-2xl backdrop-blur-md"
              >
                <form onSubmit={handleLogin} className="space-y-4">
                  <h3 className="text-gold font-bold text-sm tracking-widest uppercase text-center mb-2">
                    Admin Access
                  </h3>
                  <input
                    type="text"
                    placeholder="Username"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className="w-full bg-black/40 border border-gold/20 rounded px-3 py-2 text-gold text-xs focus:ring-1 focus:ring-gold/40 focus:outline-none"
                  />
                  <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-black/40 border border-gold/20 rounded px-3 py-2 text-gold text-xs focus:ring-1 focus:ring-gold/40 focus:outline-none"
                  />
                  {error && (
                    <p className="text-red-500 text-[10px] text-center">{error}</p>
                  )}
                  <button
                    type="submit"
                    className="w-full py-2 bg-gold text-black font-black text-[10px] uppercase tracking-widest rounded hover:bg-white transition-colors"
                  >
                    Authenticate
                  </button>
                </form>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      ) : (
        <div className="flex gap-2">
          <button
            onClick={onSave}
            disabled={saving}
            className="flex items-center gap-2 px-4 py-2 bg-green-500/20 border border-green-500/50 rounded-lg text-green-400 hover:bg-green-500/30 transition-all text-xs font-bold uppercase tracking-widest disabled:opacity-50"
            type="button"
          >
            <Save className="w-4 h-4" /> {saving ? "Speichert..." : "Speichern"}
          </button>
          <button
            onClick={() => onLogin(false)}
            className="flex items-center gap-2 px-4 py-2 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400 hover:bg-red-500/30 transition-all text-xs font-bold uppercase tracking-widest"
            type="button"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      )}
    </div>
  );
};

export default AdminPanel;
