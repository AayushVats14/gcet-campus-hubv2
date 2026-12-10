import { useState, useMemo } from "react";
import {
  Bell,
  FolderOpen,
  Megaphone,
  Trash2,
  ExternalLink,
  AlertOctagon,
} from "lucide-react";
import { useApp } from "../context/AppContext";

export default function NoticeboardPage() {
  const { isAdmin, notices, addNotice, deleteNotice, vaultItems } = useApp();
  const [activeTab, setActiveTab] = useState("notices");
  const [vaultFilter, setVaultFilter] = useState("All");

  const [newNotice, setNewNotice] = useState({
    title: "",
    sender: "Dean Academics",
    content: "",
    isUrgent: false,
  });

  const filteredVault = useMemo(() => {
    if (vaultFilter === "All") return vaultItems;
    return vaultItems.filter((item) => item.type === vaultFilter);
  }, [vaultItems, vaultFilter]);

  const handlePost = (e) => {
    e.preventDefault();
    addNotice(newNotice);
    setNewNotice({
      title: "",
      sender: "Dean Academics",
      content: "",
      isUrgent: false,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <Bell className="w-7 h-7 text-purple-400" />
          Campus Board &amp; Vault
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isAdmin
            ? "Admin Broadcast Desk: Publish urgent alerts or remove expired announcements."
            : "Official GCET announcements, PYQs, lecture notes, and lab manuals."}
        </p>
      </div>

      {isAdmin ? (
        /* ADMIN BROADCAST VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handlePost}
            className="lg:col-span-5 bg-slate-900 border border-purple-500/30 rounded-2xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Megaphone className="w-5 h-5 text-purple-400" />
              Broadcast Announcement
            </h2>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                Notice Title
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Tomorrow's Physics Lab Rescheduled"
                value={newNotice.title}
                onChange={(e) =>
                  setNewNotice({ ...newNotice, title: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                Posted By
              </label>
              <input
                type="text"
                required
                value={newNotice.sender}
                onChange={(e) =>
                  setNewNotice({ ...newNotice, sender: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-purple-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                Message
              </label>
              <textarea
                required
                rows={4}
                placeholder="Type official notice details..."
                value={newNotice.content}
                onChange={(e) =>
                  setNewNotice({ ...newNotice, content: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-purple-400 resize-none"
              />
            </div>

            <label className="flex items-center gap-2.5 text-sm text-red-300 font-semibold cursor-pointer select-none">
              <input
                type="checkbox"
                checked={newNotice.isUrgent}
                onChange={(e) =>
                  setNewNotice({ ...newNotice, isUrgent: e.target.checked })
                }
                className="w-4 h-4 accent-red-500 rounded cursor-pointer"
              />
              Mark as URGENT (Red Highlight)
            </label>

            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold text-sm py-2.5 rounded-xl transition cursor-pointer"
            >
              Publish Notice
            </button>
          </form>

          {/* Manage Existing Notices */}
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-lg font-bold text-white">
              Active Announcements ({notices.length})
            </h2>
            <div className="space-y-3">
              {notices.map((notice) => (
                <div
                  key={notice.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {notice.isUrgent && (
                        <span className="px-2 py-0.5 text-[10px] font-bold uppercase bg-red-500/15 text-red-300 border border-red-500/30 rounded">
                          Urgent
                        </span>
                      )}
                      <h3 className="font-bold text-white">{notice.title}</h3>
                    </div>
                    <p className="text-xs text-purple-300">
                      {notice.sender} <span className="text-slate-600">•</span>{" "}
                      {notice.date}
                    </p>
                    <p className="text-sm text-slate-400 pt-1">
                      {notice.content}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteNotice(notice.id)}
                    title="Delete notice"
                    className="p-2 rounded-xl bg-red-500/10 hover:bg-red-600 text-red-400 hover:text-white transition shrink-0 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              {notices.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-8 bg-slate-900 rounded-2xl border border-slate-800">
                  No active notices published.
                </p>
              )}
            </div>

            <div className="bg-slate-900/60 border border-dashed border-slate-700 rounded-2xl p-4 text-xs text-slate-400">
              <span className="font-bold text-purple-400">
                Decoupled PYQ Vault:
              </span>{" "}
              Drop lecture PDFs directly into the shared Google Drive
              folder—students access the latest uploads immediately with zero
              server storage cost.
            </div>
          </div>
        </div>
      ) : (
        /* STUDENT TABBED VIEW */
        <div className="space-y-6">
          <div className="inline-flex bg-slate-900 border border-slate-800 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab("notices")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === "notices"
                  ? "bg-purple-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <Bell className="w-4 h-4" />
              Official Notices
            </button>
            <button
              onClick={() => setActiveTab("vault")}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition cursor-pointer ${
                activeTab === "vault"
                  ? "bg-purple-600 text-white shadow"
                  : "text-slate-400 hover:text-white"
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              PYQ &amp; Notes Vault
            </button>
          </div>

          {activeTab === "notices" ? (
            <div className="space-y-4">
              {notices.map((notice) => (
                <div
                  key={notice.id}
                  className="bg-slate-900 border border-slate-800 rounded-2xl p-5 relative overflow-hidden"
                >
                  {notice.isUrgent && (
                    <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-red-500 shadow-[0_0_12px_rgba(239,68,68,0.8)]" />
                  )}
                  <div className="flex flex-wrap items-start justify-between gap-2 mb-1.5">
                    <div className="flex items-center gap-2">
                      {notice.isUrgent && (
                        <AlertOctagon className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                      <h2 className="text-lg font-bold text-white">
                        {notice.title}
                      </h2>
                    </div>
                    <span className="text-xs font-medium text-slate-400 bg-slate-800 px-2.5 py-1 rounded-lg">
                      {notice.date}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-purple-300 mb-3">
                    From: {notice.sender}
                  </p>
                  <p className="text-sm text-slate-300 leading-relaxed">
                    {notice.content}
                  </p>
                </div>
              ))}
              {notices.length === 0 && (
                <p className="text-sm text-slate-500 text-center py-12 bg-slate-900 rounded-2xl border border-slate-800">
                  No active notices right now.
                </p>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* Resource Type Filter */}
              <div className="flex flex-wrap gap-2">
                {["All", "PYQ", "Notes", "Lab Manual"].map((type) => (
                  <button
                    key={type}
                    onClick={() => setVaultFilter(type)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      vaultFilter === type
                        ? "bg-purple-600/20 text-purple-300 border-purple-500/40"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
                    }`}
                  >
                    {type}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredVault.map((item) => (
                  <div
                    key={item.id}
                    className="bg-slate-900 border border-slate-800 hover:border-purple-500/40 rounded-2xl p-5 flex flex-col justify-between transition"
                  >
                    <div>
                      <span
                        className={`inline-block px-2.5 py-0.5 text-[11px] font-bold rounded-md mb-3 ${
                          item.type === "PYQ"
                            ? "bg-blue-500/15 text-blue-300"
                            : item.type === "Notes"
                              ? "bg-emerald-500/15 text-emerald-300"
                              : "bg-amber-500/15 text-amber-300"
                        }`}
                      >
                        {item.type}
                      </span>
                      <h3 className="text-base font-bold text-white">
                        {item.subject}
                      </h3>
                      <p className="text-xs text-slate-400 mt-1">
                        {item.detail}
                      </p>
                    </div>

                    <a
                      href={item.link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-purple-400 hover:text-purple-300 transition"
                    >
                      Open in Drive
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
