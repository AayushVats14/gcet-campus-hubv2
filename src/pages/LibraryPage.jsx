import { useState, useMemo } from "react";
import {
  BookOpen,
  Search,
  ScanBarcode,
  CheckCircle2,
  Clock,
  AlertCircle,
  UserCheck,
  RotateCcw,
} from "lucide-react";
import { useApp } from "../context/AppContext";

function getDefaultDueDate() {
  const date = new Date();
  date.setDate(date.getDate() + 14);
  return date.toISOString().split("T")[0];
}

function calculateFine(dueDateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(`${dueDateStr}T00:00:00`);
  const diffDays = Math.floor((today - due) / (1000 * 60 * 60 * 24));
  return diffDays > 0 ? diffDays * 10 : 0;
}

function getEarliestReturn(issuedTo) {
  if (!issuedTo || issuedTo.length === 0) return "TBD";
  const sorted = [...issuedTo].sort((a, b) =>
    a.dueDate.localeCompare(b.dueDate),
  );
  const earliest = new Date(`${sorted[0].dueDate}T00:00:00`);
  return earliest.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export default function LibraryPage() {
  const { isAdmin, books, issueBook, returnBook } = useApp();
  const [searchTerm, setSearchTerm] = useState("");

  // Admin Issue Form state
  const [bookId, setBookId] = useState("");
  const [studentName, setStudentName] = useState("");
  const [rollNo, setRollNo] = useState("");
  const [dueDate, setDueDate] = useState(getDefaultDueDate);
  const [scanning, setScanning] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const filteredBooks = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return books;
    return books.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        b.subject.toLowerCase().includes(q) ||
        b.id.toLowerCase().includes(q),
    );
  }, [books, searchTerm]);

  // Auto-fetch book details when Book ID is typed or scanned
  const matchedBook = useMemo(
    () => books.find((b) => b.id.toLowerCase() === bookId.trim().toLowerCase()),
    [books, bookId],
  );

  // Summary Stats
  const stats = useMemo(() => {
    const totalCopies = books.reduce((sum, b) => sum + b.totalCopies, 0);
    const available = books.reduce((sum, b) => sum + b.availableCopies, 0);
    const issued = totalCopies - available;
    const totalFines = books.reduce(
      (sum, b) =>
        sum + b.issuedTo.reduce((s, st) => s + calculateFine(st.dueDate), 0),
      0,
    );
    return { totalCopies, available, issued, totalFines };
  }, [books]);

  // Simulated Barcode Scanner (picks an available book ID automatically)
  const handleSimulateScan = () => {
    const availableBooks = books.filter((b) => b.availableCopies > 0);
    if (availableBooks.length === 0) {
      setFeedback({
        ok: false,
        message: "No available books left in inventory to scan.",
      });
      return;
    }
    setScanning(true);
    setFeedback(null);
    setTimeout(() => {
      const picked =
        availableBooks[Math.floor(Math.random() * availableBooks.length)];
      setBookId(picked.id);
      setScanning(false);
      setFeedback({
        ok: true,
        message: `Barcode detected: ${picked.id} — ${picked.title}`,
      });
    }, 450);
  };

  const handleIssueSubmit = (e) => {
    e.preventDefault();
    if (!matchedBook) {
      setFeedback({
        ok: false,
        message: `No book found matching ID "${bookId}".`,
      });
      return;
    }
    if (matchedBook.availableCopies <= 0) {
      setFeedback({
        ok: false,
        message: `"${matchedBook.title}" is currently out of stock.`,
      });
      return;
    }

    issueBook(matchedBook.id, studentName, rollNo, dueDate);
    setFeedback({
      ok: true,
      message: `Issued "${matchedBook.title}" to ${studentName.trim()} (${rollNo.trim().toUpperCase()}).`,
    });
    setBookId("");
    setStudentName("");
    setRollNo("");
    setDueDate(getDefaultDueDate());
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold text-white flex items-center gap-2.5">
          <BookOpen className="w-7 h-7 text-amber-400" />
          Central Library
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          {isAdmin
            ? "Admin Desk: Scan & issue textbooks, track circulation, and collect overdue fines."
            : "Check live textbook availability and expected return dates."}
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold">
            Total Stock
          </p>
          <p className="text-2xl font-bold text-white mt-1">
            {stats.totalCopies}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold">
            Available
          </p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {stats.available}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold">
            Issued Out
          </p>
          <p className="text-2xl font-bold text-amber-400 mt-1">
            {stats.issued}
          </p>
        </div>
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <p className="text-xs text-slate-400 uppercase font-semibold">
            {isAdmin ? "Pending Fines" : "Catalog Titles"}
          </p>
          <p
            className={`text-2xl font-bold mt-1 ${
              isAdmin && stats.totalFines > 0 ? "text-red-400" : "text-blue-400"
            }`}
          >
            {isAdmin ? `₹${stats.totalFines}` : books.length}
          </p>
        </div>
      </div>

      {/* Admin Issue Panel */}
      {isAdmin && (
        <div className="bg-slate-900 border border-amber-500/30 rounded-2xl p-5 shadow-lg space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <ScanBarcode className="w-5 h-5 text-amber-400" />
              Issue Book Desk
            </h2>
            <button
              type="button"
              onClick={handleSimulateScan}
              disabled={scanning}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 border border-amber-500/30 transition cursor-pointer disabled:opacity-50"
            >
              <ScanBarcode className="w-4 h-4" />
              {scanning ? "Scanning Barcode..." : "Simulate Barcode Scan"}
            </button>
          </div>

          <form
            onSubmit={handleIssueSubmit}
            className="grid grid-cols-1 md:grid-cols-4 gap-3 items-end"
          >
            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Book Barcode / ID
              </label>
              <input
                type="text"
                required
                placeholder="e.g. GCET-101"
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Student Name
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ananya Verma"
                value={studentName}
                onChange={(e) => setStudentName(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-amber-400"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Roll Number
              </label>
              <input
                type="text"
                required
                placeholder="e.g. 2026CS105"
                value={rollNo}
                onChange={(e) => setRollNo(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-amber-400 uppercase"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1">
                Due Date
              </label>
              <input
                type="date"
                required
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-800 text-white text-sm border border-slate-700 focus:outline-none focus:border-amber-400"
              />
            </div>

            {/* Auto-fetched Book Preview Bar */}
            {matchedBook && (
              <div className="md:col-span-3 bg-slate-800/70 border border-slate-700 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="text-slate-400">Auto-Fetched: </span>
                  <span className="text-white font-bold">
                    {matchedBook.title}
                  </span>
                  <span className="text-slate-400">
                    {" "}
                    by {matchedBook.author}
                  </span>
                </div>
                <span
                  className={`font-bold ${
                    matchedBook.availableCopies > 0
                      ? "text-emerald-400"
                      : "text-red-400"
                  }`}
                >
                  {matchedBook.availableCopies} / {matchedBook.totalCopies}{" "}
                  available
                </span>
              </div>
            )}

            <button
              type="submit"
              className={`${
                matchedBook ? "md:col-span-1" : "md:col-span-4"
              } bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-sm py-2.5 px-4 rounded-xl transition cursor-pointer`}
            >
              Confirm Issue
            </button>
          </form>

          {feedback && (
            <div
              className={`text-xs font-medium px-3.5 py-2.5 rounded-xl border ${
                feedback.ok
                  ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/30"
                  : "bg-red-500/10 text-red-300 border-red-500/30"
              }`}
            >
              {feedback.message}
            </div>
          )}
        </div>
      )}

      {/* Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search by title, author, subject, or book ID (e.g. GCET-102)..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-10 pr-4 py-3 rounded-xl bg-slate-900 text-white text-sm border border-slate-800 focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Catalog / Circulation Views */}
      {isAdmin ? (
        <div className="space-y-4">
          {filteredBooks.map((book) => (
            <div
              key={book.id}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4"
            >
              <div className="flex flex-wrap justify-between items-start gap-2 border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                      {book.id}
                    </span>
                    <span className="text-xs text-slate-400">
                      {book.subject}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-white mt-1">
                    {book.title}
                  </h3>
                  <p className="text-xs text-slate-400">{book.author}</p>
                </div>
                <div className="text-right">
                  <span
                    className={`inline-block px-2.5 py-1 rounded-lg text-xs font-bold ${
                      book.availableCopies > 0
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {book.availableCopies} / {book.totalCopies} Available
                  </span>
                </div>
              </div>

              {book.issuedTo.length > 0 ? (
                <div className="space-y-2">
                  <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    Active Borrowers ({book.issuedTo.length})
                  </p>
                  {book.issuedTo.map((student, idx) => {
                    const fine = calculateFine(student.dueDate);
                    return (
                      <div
                        key={`${student.rollNo}-${idx}`}
                        className="bg-slate-950/70 border border-slate-800 rounded-xl px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-3 text-sm"
                      >
                        <div>
                          <span className="text-white font-semibold">
                            {student.studentName}
                          </span>
                          <span className="text-slate-500 font-mono text-xs ml-2">
                            {student.rollNo}
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3 text-xs">
                          <span className="text-slate-400">
                            Due: {student.dueDate}
                          </span>
                          {fine > 0 ? (
                            <span className="px-2 py-0.5 rounded bg-red-500/15 text-red-300 font-bold border border-red-500/30">
                              Overdue Fine: ₹{fine}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 font-bold border border-emerald-500/20">
                              On Time
                            </span>
                          )}
                          <button
                            onClick={() => returnBook(book.id, student.rollNo)}
                            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-blue-600 text-slate-200 hover:text-white font-semibold transition cursor-pointer"
                          >
                            <RotateCcw className="w-3 h-3" />
                            Return
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-xs text-slate-500 italic">
                  All copies currently on shelf.
                </p>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBooks.map((book) => {
            const inStock = book.availableCopies > 0;
            return (
              <div
                key={book.id}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-2xl p-5 flex flex-col justify-between transition"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <span className="text-xs font-mono text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                      {book.id} • {book.subject}
                    </span>
                    {inStock ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/20">
                        <CheckCircle2 className="w-3 h-3" />
                        Available
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-500/15 text-red-300 border border-red-500/20">
                        <AlertCircle className="w-3 h-3" />
                        Out of Stock
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg font-bold text-white">{book.title}</h2>
                  <p className="text-sm text-slate-400 mt-0.5">{book.author}</p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
                  {inStock ? (
                    <span className="text-emerald-400 font-semibold">
                      {book.availableCopies} of {book.totalCopies} copies on
                      shelf
                    </span>
                  ) : (
                    <span className="text-amber-300 font-semibold flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Expected Return: {getEarliestReturn(book.issuedTo)}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
          {filteredBooks.length === 0 && (
            <div className="col-span-full text-center py-12 text-slate-500 text-sm">
              No textbooks match &ldquo;{searchTerm}&rdquo;.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
