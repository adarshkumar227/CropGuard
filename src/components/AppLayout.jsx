import { Outlet } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext.jsx";
import Navbar from "./Navbar.jsx";

export default function AppLayout() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <div className="mb-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <p className="text-sm text-slate-500 dark:text-slate-400">Logged in as</p>
          <h2 className="mt-1 text-2xl font-semibold">{user?.fullName}</h2>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{user?.email}</p>
        </div>
        <Outlet />
      </main>
    </div>
  );
}
