import { useEffect, useState } from "react";
import { Brain, History, Leaf, ScanSearch } from "lucide-react";
import { Link } from "react-router-dom";
import { apiRequest, resolveApiUrl } from "../lib/api.js";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [predictions, setPredictions] = useState([]);
  const [modelInfo, setModelInfo] = useState(null);

  useEffect(() => {
    let active = true;

    async function loadData() {
      try {
        const [predictionResponse, modelResponse] = await Promise.all([
          apiRequest("/predictions"),
          apiRequest("/model-info"),
        ]);

        if (!active) {
          return;
        }

        setPredictions(predictionResponse.items || []);
        setModelInfo(modelResponse);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadData();
    return () => {
      active = false;
    };
  }, []);

  const healthyCount = predictions.filter((item) => item.isHealthy).length;
  const latestPrediction = predictions[0];

  const stats = [
    {
      label: "Total predictions",
      value: predictions.length,
      icon: History,
    },
    {
      label: "Healthy detections",
      value: healthyCount,
      icon: Leaf,
    },
    {
      label: "Model classes",
      value: modelInfo?.classes ?? "--",
      icon: Brain,
    },
  ];

  return (
    <div className="space-y-6">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">Dashboard</p>
            <h3 className="mt-2 text-3xl font-semibold">Your crop monitoring summary</h3>
            <p className="mt-2 text-slate-600 dark:text-slate-300">
              Logged predictions and uploaded leaf images are stored in MongoDB and linked to your
              account.
            </p>
          </div>
          <Link
            to="/predict"
            className="inline-flex items-center gap-2 rounded-2xl bg-green-600 px-5 py-3 font-medium text-white hover:bg-green-500"
          >
            <ScanSearch className="h-5 w-5" />
            Start prediction
          </Link>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.label}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300">
                <Icon className="h-5 w-5" />
              </div>
              <p className="mt-4 text-3xl font-semibold">{item.value}</p>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{item.label}</p>
            </div>
          );
        })}
      </section>

      <section className="grid gap-6 lg:grid-cols-[1fr_1fr]">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-xl font-semibold">Current model</h4>
          {loading ? (
            <p className="mt-4 text-slate-500 dark:text-slate-400">Loading model details...</p>
          ) : (
            <div className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300">
              <p>
                <span className="font-medium text-slate-900 dark:text-white">Model:</span>{" "}
                {modelInfo?.model_name}
              </p>
              <p>
                <span className="font-medium text-slate-900 dark:text-white">Saved file:</span>{" "}
                {modelInfo?.model_file}
              </p>
              <p>
                <span className="font-medium text-slate-900 dark:text-white">Dataset:</span>{" "}
                {modelInfo?.dataset_name}
              </p>
              <p>
                <span className="font-medium text-slate-900 dark:text-white">Input size:</span>{" "}
                {modelInfo?.input_size}
              </p>
            </div>
          )}
        </div>

        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h4 className="text-xl font-semibold">Latest prediction</h4>
          {!latestPrediction ? (
            <p className="mt-4 text-slate-500 dark:text-slate-400">
              No prediction has been saved yet.
            </p>
          ) : (
            <div className="mt-4 flex gap-4">
              <img
                src={resolveApiUrl(latestPrediction.imageUrl)}
                alt={latestPrediction.imageName}
                className="h-24 w-24 rounded-2xl object-cover"
              />
              <div className="min-w-0">
                <p className="text-lg font-semibold">{latestPrediction.disease}</p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Confidence: {latestPrediction.confidence}%
                </p>
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                  Model: {latestPrediction.modelName}
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
