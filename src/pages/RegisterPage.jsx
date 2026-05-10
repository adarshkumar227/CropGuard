import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import ThemeToggle from "../components/ThemeToggle.jsx";
import { useAuth } from "../contexts/AuthContext.jsx";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);

    try {
      await register(form);
      toast.success("Registration successful. Please login.");
      navigate("/login");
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
        <section className="rounded-3xl bg-slate-900 p-8 text-white shadow-sm dark:bg-slate-900">
          <p className="text-sm uppercase tracking-wide text-slate-300">Farmer Access</p>
          <h1 className="mt-4 text-4xl font-semibold">Create your farmer account</h1>
          <p className="mt-4 max-w-xl text-slate-300">
            Your prediction history, uploaded images, and session access will be stored securely in
            the local MongoDB database.
          </p>
        </section>

        <section className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-2xl font-semibold text-slate-900 dark:text-white">Register</h2>
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="mb-2 block text-sm text-slate-600 dark:text-slate-300">Full name</span>
              <input
                type="text"
                value={form.fullName}
                onChange={(event) => setForm({ ...form, fullName: event.target.value })}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-green-500 dark:border-slate-700 dark:bg-slate-950"
                placeholder="Farmer name"
                required
              />
            </label>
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
                placeholder="Minimum 6 characters"
                required
              />
            </label>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-2xl bg-green-600 px-4 py-3 font-medium text-white transition hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Creating account..." : "Register"}
            </button>
          </form>
          <p className="mt-6 text-sm text-slate-600 dark:text-slate-300">
            Already registered?{" "}
            <Link to="/login" className="font-medium text-green-600 hover:text-green-500">
              Login here
            </Link>
          </p>
        </section>
      </div>
    </div>
  );
}
