import { useState } from "react";
import { NavLink } from "react-router-dom";
import {
  MapPin,
  BookOpen,
  AlertTriangle,
  Bell,
  Lock,
  ShieldCheck,
  LogOut,
  RotateCcw,
  X,
} from "lucide-react";
import { useApp } from "../context/AppContext";

const NAV_ITEMS = [
  { to: "/", label: "Map", icon: MapPin },
  { to: "/library", label: "Library", icon: BookOpen },
  { to: "/complaints", label: "Complaints", icon: AlertTriangle },
  { to: "/notices", label: "Board & PYQs", icon: Bell },
];

export default function Navbar() {
  const { isAdmin, loginAdmin, logoutAdmin, resetDemoData } = useApp();
  const [showModal, setShowModal] = useState(false);
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginAdmin(pin)) {
      setShowModal(false);
      setPin("");
      setError("");
    } else {
      setError("Invalid PIN. Try 1234 for demo access.");
    }
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Reset all books, tickets, and notices back to demo defaults?",
      )
    ) {
      resetDemoData();
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          {/* Brand Logo */}
          <NavLink to="/" className="flex items-center gap-2.5 group">
            <svg
              className="w-8 h-8 drop-shadow-md transition-transform group-hover:scale-105"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M16 2C8.268 2 2 8.268 2 16C2 23.732 8.268 30 16 30C23.732 30 30 23.732 30 16V14H16V20H23.382C22.187 24.032 19.387 26 16 26C10.477 26 6 21.523 6 16C6 10.477 10.477 6 16 6C18.425 6 20.648 6.862 22.361 8.277L26.657 3.98C23.856 1.488 20.1 2 16 2Z"
                fill="#DC2626"
              />
              <circle cx="22" cy="8" r="3.5" fill="#EAB308" />
              <circle cx="27" cy="14" r="3.5" fill="#3B82F6" />
            </svg>
            <div className="leading-tight">
              <span className="font-extrabold text-lg tracking-wider text-white">
                GCET <span className="text-red-500">HUB</span>
              </span>
              <span className="block text-[10px] font-medium text-slate-400 tracking-widest uppercase">
                Campus Utility
              </span>
            </div>
          </NavLink>

          {/* Navigation Links */}
          <div className="flex items-center gap-1 order-3 md:order-2 w-full md:w-auto justify-between md:justify-center border-t border-slate-800 md:border-none pt-2 md:pt-0">
            {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                end={to === "/"}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? "bg-slate-800 text-white shadow-sm ring-1 ring-slate-700"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{label}</span>
              </NavLink>
            ))}
          </div>

          {/* Global Admin Controls */}
          <div className="flex items-center gap-2 order-2 md:order-3">
            {isAdmin ? (
              <>
                <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-red-500/15 text-red-400 border border-red-500/30">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </span>
                <button
                  onClick={handleReset}
                  title="Reset Demo Data"
                  className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white border border-slate-700 transition cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
                <button
                  onClick={logoutAdmin}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-red-600/20 hover:bg-red-600 text-red-300 hover:text-white border border-red-500/40 transition cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  Exit
                </button>
              </>
            ) : (
              <button
                onClick={() => setShowModal(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5 text-amber-400" />
                Admin Login
              </button>
            )}
          </div>
        </div>
      </nav>

      {/* Admin PIN Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-red-400" />
                <h2 className="text-lg font-bold text-white">Admin Access</h2>
              </div>
              <button
                onClick={() => {
                  setShowModal(false);
                  setError("");
                  setPin("");
                }}
                className="text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-400 mb-4">
              Unlock inventory management, ticket resolution, and notice
              broadcasting.
              <span className="block mt-1 text-amber-400/90 font-mono">
                Demo PIN: 1234
              </span>
            </p>

            <form onSubmit={handleLogin} className="space-y-4">
              <input
                type="password"
                autoFocus
                maxLength={8}
                placeholder="Enter Admin PIN..."
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  setError("");
                }}
                className="w-full px-4 py-3 rounded-xl bg-slate-800 text-white tracking-widest text-center font-mono text-lg border border-slate-700 focus:outline-none focus:border-red-500"
              />
              {error && (
                <p className="text-xs text-red-400 text-center">{error}</p>
              )}
              <button
                type="submit"
                className="w-full bg-red-600 hover:bg-red-500 text-white font-bold py-2.5 rounded-xl transition cursor-pointer"
              >
                Unlock Command Center
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
