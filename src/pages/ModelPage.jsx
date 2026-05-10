import { useEffect, useState } from "react";
import { apiRequest } from "../lib/api.js";

export default function ModelPage() {
  const [modelInfo, setModelInfo] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadModelInfo() {
      const data = await apiRequest("/model-info");
      if (active) {
        setModelInfo(data);
      }
    }

    loadModelInfo();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <p className="text-sm text-slate-500 dark:text-slate-400">Model details</p>
        <h3 className="mt-2 text-3xl font-semibold">{modelInfo?.model_name ?? "Loading..."}</h3>
        <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">Saved model file</p>
            <p className="mt-2 font-medium">{modelInfo?.model_file}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">Dataset</p>
            <p className="mt-2 font-medium">{modelInfo?.dataset_name}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">Classes</p>
            <p className="mt-2 font-medium">{modelInfo?.classes}</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-4 dark:bg-slate-950">
            <p className="text-sm text-slate-500 dark:text-slate-400">Input size</p>
            <p className="mt-2 font-medium">{modelInfo?.input_size}</p>
          </div>
        </div>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h4 className="text-2xl font-semibold">Architecture images</h4>
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          {(modelInfo?.architectureImages ?? []).map((item) => (
            <figure
              key={item.path}
              className="overflow-hidden rounded-3xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950"
            >
              <img src={item.path} alt={item.title} className="w-full object-cover" />
              <figcaption className="border-t border-slate-200 px-4 py-3 text-sm text-slate-600 dark:border-slate-800 dark:text-slate-300">
                {item.title}
              </figcaption>
            </figure>
          ))}
        </div>
      </section>
    </div>
  );
}
