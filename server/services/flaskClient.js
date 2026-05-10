const FLASK_API_URL = process.env.FLASK_API_URL ?? "http://127.0.0.1:8000";

export async function predictWithFlask(file) {
  const formData = new FormData();
  const blob = new Blob([file.buffer], { type: file.mimetype || "image/jpeg" });
  formData.append("image", blob, file.originalname);

  const response = await fetch(`${FLASK_API_URL}/predict`, {
    method: "POST",
    body: formData,
  });

  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = payload?.error || "Flask prediction request failed.";
    throw new Error(message);
  }

  return payload;
}

export async function fetchModelInfo() {
  const response = await fetch(`${FLASK_API_URL}/model-info`);
  const payload = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(payload?.error || "Could not fetch model info from Flask.");
  }

  return payload;
}
