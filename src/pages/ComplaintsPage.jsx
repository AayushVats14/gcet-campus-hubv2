import { useState, useMemo } from "react";
import { AlertTriangle, Send, Wrench, CheckCircle2, Clock } from "lucide-react";
import { useApp } from "../context/AppContext";

const CATEGORIES = [
  "Electrical",
  "Sanitation",
  "IT/Network",
  "Infrastructure",
  "Ragging/Discipline",
  "Other",
];

function getStatusStyle(status) {
  switch (status) {
    case "Resolved":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";
    case "Working":
      return "bg-blue-500/15 text-blue-300 border-blue-500/30";
    default:
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
  }
}

export default function ComplaintsPage() {
  const { isAdmin, tickets, addTicket, updateTicketStatus } = useApp();
  const [filter, setFilter] = useState("All");
  const [submittedBanner, setSubmittedBanner] = useState(false);

  const [formData, setFormData] = useState({
    category: "Electrical",
    location: "",
    description: "",
  });

  const filteredTickets = useMemo(() => {
    if (filter === "All") return tickets;
    return tickets.filter((t) => t.status === filter);
  }, [tickets, filter]);

  const counts = useMemo(
    () => ({
      All: tickets.length,
      Pending: tickets.filter((t) => t.status === "Pending").length,
      Working: tickets.filter((t) => t.status === "Working").length,
      Resolved: tickets.filter((t) => t.status === "Resolved").length,
    }),
    [tickets],
  );

  const handleSubmit = (e) => {
    e.preventDefault();
    addTicket(formData);
    setFormData({ category: "Electrical", location: "", description: "" });
    setSubmittedBanner(true);
    setTimeout(() => setSubmittedBanner(false), 3000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <AlertTriangle className="w-7 h-7 text-red-400" />
          Complaint Box
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isAdmin
            ? "Admin Ticket Queue: Acknowledge issues and mark resolutions in real time."
            : "Report campus maintenance, lab, or facility issues and track resolution status."}
        </p>
      </div>

      {/* Status Filter Bar */}
      <div className="flex flex-wrap gap-2">
        {["All", "Pending", "Working", "Resolved"].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
              filter === status
                ? "bg-slate-800 text-white border-slate-600"
                : "bg-slate-900 text-slate-400 border-slate-800 hover:text-white"
            }`}
          >
            {status} <span className="ml-1 opacity-70">({counts[status]})</span>
          </button>
        ))}
      </div>

      {isAdmin ? (
        /* ADMIN TICKET QUEUE */
        <div className="space-y-3">
          {filteredTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="font-mono font-bold text-white">
                    {ticket.id}
                  </span>
                  <span
                    className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${getStatusStyle(
                      ticket.status,
                    )}`}
                  >
                    {ticket.status}
                  </span>
                  <span className="text-xs text-slate-500">{ticket.date}</span>
                </div>
                <p className="text-sm font-semibold text-red-300">
                  {ticket.category} <span className="text-slate-600">•</span>{" "}
                  <span className="text-slate-200">{ticket.location}</span>
                </p>
                <p className="text-sm text-slate-300 bg-slate-950/70 border border-slate-800 rounded-xl p-3">
                  {ticket.description}
                </p>
              </div>

              {/* Admin Action Buttons */}
              <div className="flex md:flex-col justify-end gap-2 shrink-0 md:w-40">
                {ticket.status === "Pending" && (
                  <button
                    onClick={() => updateTicketStatus(ticket.id, "Working")}
                    className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition cursor-pointer"
                  >
                    <Wrench className="w-3.5 h-3.5" />
                    Mark Working
                  </button>
                )}
                {ticket.status !== "Resolved" ? (
                  <button
                    onClick={() => updateTicketStatus(ticket.id, "Resolved")}
                    className="flex-1 md:flex-none flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Resolved
                  </button>
                ) : (
                  <div className="flex items-center justify-center gap-1.5 text-emerald-400 text-xs font-bold py-2 px-3 bg-emerald-500/10 rounded-xl border border-emerald-500/20">
                    <CheckCircle2 className="w-4 h-4" />
                    Ticket Closed
                  </div>
                )}
              </div>
            </div>
          ))}
          {filteredTickets.length === 0 && (
            <div className="text-center py-12 text-slate-500 text-sm bg-slate-900 rounded-2xl border border-slate-800">
              No tickets in the &ldquo;{filter}&rdquo; queue.
            </div>
          )}
        </div>
      ) : (
        /* STUDENT VIEW */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Submission Form */}
          <form
            onSubmit={handleSubmit}
            className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 h-fit"
          >
            <h2 className="text-lg font-bold text-white">Raise a Ticket</h2>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                Issue Category
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-red-400"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                Location (Block &amp; Room)
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Block B, Lab 3"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-red-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1.5">
                Description
              </label>
              <textarea
                required
                rows={4}
                placeholder="Describe the problem briefly..."
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-red-400 resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-2 bg-red-600 hover:bg-red-500 text-white font-bold text-sm py-2.5 rounded-xl transition cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Submit Ticket
            </button>

            {submittedBanner && (
              <p className="text-xs text-emerald-400 text-center font-medium">
                Ticket logged! Maintenance can now track it.
              </p>
            )}
          </form>

          {/* Student Ticket Feed */}
          <div className="lg:col-span-7 space-y-3">
            <h2 className="text-lg font-bold text-white">
              Recent Campus Tickets
            </h2>
            {filteredTickets.map((ticket) => (
              <div
                key={ticket.id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono font-bold text-white text-sm">
                      {ticket.id}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 text-xs font-bold rounded-full border ${getStatusStyle(
                        ticket.status,
                      )}`}
                    >
                      {ticket.status}
                    </span>
                  </div>
                  <span className="text-xs text-slate-500 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {ticket.date}
                  </span>
                </div>
                <p className="text-xs font-semibold text-slate-300">
                  {ticket.category} <span className="text-slate-600">•</span>{" "}
                  {ticket.location}
                </p>
                <p className="text-sm text-slate-400">{ticket.description}</p>
              </div>
            ))}
            {filteredTickets.length === 0 && (
              <div className="text-center py-10 text-slate-500 text-sm bg-slate-900 rounded-2xl border border-slate-800">
                No tickets match this filter.
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
