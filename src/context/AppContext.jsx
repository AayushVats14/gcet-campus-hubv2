import { createContext, useContext, useState, useEffect } from "react";
import {
  INITIAL_BOOKS,
  INITIAL_TICKETS,
  INITIAL_NOTICES,
  INITIAL_VAULT,
} from "../data/seedData";

const AppContext = createContext();

const STORAGE_KEYS = {
  books: "gcet_hub_v2_books",
  tickets: "gcet_hub_v2_tickets",
  notices: "gcet_hub_v2_notices",
};

const ADMIN_PIN = "1234";

function usePersistentState(key, fallback) {
  const [state, setState] = useState(() => {
    try {
      const saved = localStorage.getItem(key);
      return saved ? JSON.parse(saved) : fallback;
    } catch {
      return fallback;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, state]);

  return [state, setState];
}

export function AppProvider({ children }) {
  const [isAdmin, setIsAdmin] = useState(false);
  const [books, setBooks] = usePersistentState(
    STORAGE_KEYS.books,
    INITIAL_BOOKS,
  );
  const [tickets, setTickets] = usePersistentState(
    STORAGE_KEYS.tickets,
    INITIAL_TICKETS,
  );
  const [notices, setNotices] = usePersistentState(
    STORAGE_KEYS.notices,
    INITIAL_NOTICES,
  );

  // Global Admin Auth
  const loginAdmin = (pin) => {
    if (pin.trim() === ADMIN_PIN) {
      setIsAdmin(true);
      return true;
    }
    return false;
  };

  const logoutAdmin = () => setIsAdmin(false);

  // Library Actions
  const issueBook = (bookId, studentName, rollNo, dueDate) => {
    let result = { ok: false, message: "Book ID not found." };

    setBooks((prev) =>
      prev.map((book) => {
        if (book.id.toLowerCase() !== bookId.trim().toLowerCase()) return book;
        if (book.availableCopies <= 0) {
          result = {
            ok: false,
            message: `"${book.title}" is currently out of stock.`,
          };
          return book;
        }
        result = {
          ok: true,
          message: `Issued "${book.title}" to ${studentName}.`,
        };
        return {
          ...book,
          availableCopies: book.availableCopies - 1,
          issuedTo: [
            ...book.issuedTo,
            {
              studentName: studentName.trim(),
              rollNo: rollNo.trim().toUpperCase(),
              dueDate,
            },
          ],
        };
      }),
    );

    return result;
  };

  const returnBook = (bookId, rollNo) => {
    setBooks((prev) =>
      prev.map((book) => {
        if (book.id !== bookId) return book;
        const idx = book.issuedTo.findIndex((s) => s.rollNo === rollNo);
        if (idx === -1) return book;
        const updatedIssued = [...book.issuedTo];
        updatedIssued.splice(idx, 1);
        return {
          ...book,
          availableCopies: Math.min(book.totalCopies, book.availableCopies + 1),
          issuedTo: updatedIssued,
        };
      }),
    );
  };

  // Complaint Actions
  const addTicket = ({ category, location, description }) => {
    const newTicket = {
      id: `TKT-${Math.floor(Math.random() * 900) + 100}`,
      category,
      location: location.trim(),
      description: description.trim(),
      status: "Pending",
      date: "Just now",
    };
    setTickets((prev) => [newTicket, ...prev]);
  };

  const updateTicketStatus = (id, status) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
  };

  // Noticeboard Actions
  const addNotice = ({ title, sender, content, isUrgent }) => {
    const notice = {
      id: Date.now(),
      title: title.trim(),
      sender: sender.trim() || "Admin",
      content: content.trim(),
      isUrgent,
      date: new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      }),
    };
    setNotices((prev) => [notice, ...prev]);
  };

  const deleteNotice = (id) => {
    setNotices((prev) => prev.filter((n) => n.id !== id));
  };

  // Reset all persisted demo data cleanly
  const resetDemoData = () => {
    Object.values(STORAGE_KEYS).forEach((k) => localStorage.removeItem(k));
    setBooks(INITIAL_BOOKS);
    setTickets(INITIAL_TICKETS);
    setNotices(INITIAL_NOTICES);
  };

  return (
    <AppContext.Provider
      value={{
        isAdmin,
        loginAdmin,
        logoutAdmin,
        books,
        issueBook,
        returnBook,
        tickets,
        addTicket,
        updateTicketStatus,
        notices,
        addNotice,
        deleteNotice,
        vaultItems: INITIAL_VAULT,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
