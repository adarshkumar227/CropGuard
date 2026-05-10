import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest, resolveApiUrl } from "../lib/api.js";

export default function HistoryPage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function loadHistory() {
      try {
        const data = await apiRequest("/predictions");
        if (active) {
          setItems(data.items || []);
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadHistory();
    return () => {
      active = false;
    };
  }, []);

  async function handleDelete(id) {
    try {
      await apiRequest(`/predictions/${id}`, {
        method: "DELETE",
      });
      setItems((current) => current.filter((item) => item.id !== id));
      toast.success("Prediction removed.");
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (loading) {
    return (
      <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        Loading prediction history...
      </div>
    );
  }

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-2xl font-semibold">Prediction history</h3>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Every prediction is stored with its uploaded image in MongoDB.
          </p>
        </div>
      </div>

      {items.length === 0 ? (
        <p className="mt-6 text-slate-500 dark:text-slate-400">No predictions saved yet.</p>
      ) : (
        <div className="mt-6 space-y-4">
          {items.map((item) => (
            <article
              key={item.id}
              className="grid gap-4 rounded-3xl border border-slate-200 p-4 dark:border-slate-800 lg:grid-cols-[150px_1fr_auto]"
            >
              <img
                src={resolveApiUrl(item.imageUrl)}
                alt={item.imageName}
                className="h-36 w-full rounded-2xl object-cover"
              />
              <div>
                <p className="text-lg font-semibold">{item.disease}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.crop}</p>
                <div className="mt-3 grid gap-2 text-sm text-slate-600 dark:text-slate-300 sm:grid-cols-2">
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">Confidence:</span>{" "}
                    {item.confidence}%
                  </p>
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">Model:</span>{" "}
                    {item.modelName}
                  </p>
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">Time:</span>{" "}
                    {item.inferenceTimeMs} ms
                  </p>
                  <p>
                    <span className="font-medium text-slate-900 dark:text-white">Date:</span>{" "}
                    {new Date(item.createdAt).toLocaleString()}
                  </p>
                </div>
              </div>
              <div className="flex items-start justify-end">
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-2xl border border-red-200 px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 dark:border-red-900 dark:hover:bg-red-950"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
