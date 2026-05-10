import { useMemo, useState } from "react";
import toast from "react-hot-toast";
import { apiRequest, resolveApiUrl } from "../lib/api.js";

export default function PredictPage() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);

  async function handleSubmit(event) {
    event.preventDefault();

    if (!file) {
      toast.error("Please choose a crop image.");
      return;
    }

    const formData = new FormData();
    formData.append("image", file);
    setLoading(true);

    try {
      const prediction = await apiRequest("/predictions", {
        method: "POST",
        body: formData,
      });
      setResult(prediction);
      toast.success("Prediction saved successfully.");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-2xl font-semibold">Upload leaf image</h3>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          The image will be sent to the Python model service and the result will be stored in
          MongoDB with your account.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-2 block text-sm text-slate-600 dark:text-slate-300">Leaf image</span>
            <input
              type="file"
              accept="image/*"
              onChange={(event) => {
                const nextFile = event.target.files?.[0] || null;
                setFile(nextFile);
                setResult(null);
              }}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm dark:border-slate-700 dark:bg-slate-950"
            />
          </label>

          {previewUrl ? (
            <img
              src={previewUrl}
              alt="Selected crop leaf"
              className="h-64 w-full rounded-3xl object-cover"
            />
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-green-600 px-4 py-3 font-medium text-white hover:bg-green-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Running model..." : "Predict disease"}
          </button>
        </form>
      </section>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h3 className="text-2xl font-semibold">Prediction result</h3>
        {!result ? (
          <p className="mt-4 text-slate-500 dark:text-slate-400">
            Upload a leaf image to see the saved prediction here.
          </p>
        ) : (
          <div className="mt-6 space-y-5">
            <img
              src={resolveApiUrl(result.imageUrl)}
              alt={result.imageName}
              className="h-64 w-full rounded-3xl object-cover"
            />
            <div className="rounded-2xl bg-slate-50 p-5 dark:bg-slate-950">
              <p className="text-sm text-slate-500 dark:text-slate-400">Detected result</p>
              <h4 className="mt-2 text-3xl font-semibold">{result.disease}</h4>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">Crop:</span>{" "}
                  {result.crop}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">Confidence:</span>{" "}
                  {result.confidence}%
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">Model:</span>{" "}
                  {result.modelName}
                </p>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  <span className="font-medium text-slate-900 dark:text-white">Time:</span>{" "}
                  {result.inferenceTimeMs} ms
                </p>
              </div>
            </div>

            <div>
              <h5 className="text-lg font-semibold">Top predictions</h5>
              <div className="mt-3 space-y-3">
                {result.topPredictions.map((item) => (
                  <div
                    key={`${item.disease}-${item.confidence}`}
                    className="flex items-center justify-between rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-800"
                  >
                    <div>
                      <p className="font-medium">{item.disease}</p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">{item.crop}</p>
                    </div>
                    <p className="font-semibold">{item.confidence}%</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
