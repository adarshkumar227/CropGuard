import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      await login(form);
      toast.success("Login successful.");
      navigate("/dashboard");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
      <div className="mx-auto flex max-w-5xl justify-end">
        <ThemeToggle />
      </div>
      <div className="mx-auto grid max-w-5xl gap-8 py-10 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="rounded-3xl bg-green-600 p-8 text-white shadow-sm">
          <p className="text-sm uppercase tracking-wide text-green-100">Crop Guard</p>
          <h1 className="mt-4 text-4xl font-semibold">Login to your farmer dashboard</h1>
          <p className="mt-4 max-w-xl text-green-50">
            Upload crop images, run the saved deep-learning model, and store every result in MongoDB
            with your account.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Login</h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-600 dark:text-slate-300">Email</span>
              <input
                type="email"
                value={form.email}
                onChange={(event) => setForm({ ...form, email: event.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-green-500 dark:border-slate-700 dark:bg-slate-950"
                placeholder="farmer@example.com"
                required
              />
            </label>
            <label className="block">
              <span className="mb-2 block text-sm text-slate-600 dark:text-slate-300">Password</span>
              <input
                type="password"
                value={form.password}
                onChange={(event) => setForm({ ...form, password: event.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-green-500 dark:border-slate-700 dark:bg-slate-950"
                placeholder="Enter your password"
                required
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-slate-900 px-4 py-3 font-medium text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-green-600 dark:hover:bg-green-500"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
            New farmer?{" "}
            <Link to="/register" className="font-medium text-green-600 hover:text-green-500">
              Create an account
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
