import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "./context/AppContext";
import Navbar from "./components/Navbar";
import MapPage from "./pages/MapPage";
import LibraryPage from "./pages/LibraryPage";
import ComplaintsPage from "./pages/ComplaintsPage";
import NoticeboardPage from "./pages/NoticeboardPage";

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
          <Navbar />
          <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:py-8">
            <Routes>
              <Route path="/" element={<MapPage />} />
              <Route path="/library" element={<LibraryPage />} />
              <Route path="/complaints" element={<ComplaintsPage />} />
              <Route path="/notices" element={<NoticeboardPage />} />
            </Routes>
          </main>
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
