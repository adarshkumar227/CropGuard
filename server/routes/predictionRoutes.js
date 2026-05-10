import { Router } from "express";
import multer from "multer";
import { requireAuth } from "../middleware/requireAuth.js";
import { Prediction } from "../models/Prediction.js";
import { fetchModelInfo, predictWithFlask } from "../services/flaskClient.js";
import { serializePrediction } from "../utils/serializePrediction.js";

const router = Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 8 * 1024 * 1024,
  },
});

router.use(requireAuth);

router.get("/", async (req, res) => {
  const predictions = await Prediction.find({ user: req.session.userId }).sort({
    createdAt: -1,
  });

  res.json({ items: predictions.map(serializePrediction) });
});

router.get("/:id/image", async (req, res) => {
  const prediction = await Prediction.findOne({
    _id: req.params.id,
    user: req.session.userId,
  });

  if (!prediction?.image?.data) {
    res.status(404).json({ error: "Image not found." });
    return;
  }

  res.setHeader("Content-Type", prediction.image.contentType || "image/jpeg");
  res.send(prediction.image.data);
});

router.post("/", upload.single("image"), async (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "Please upload a crop image." });
    return;
  }

  const [predictionResult, modelInfo] = await Promise.all([
    predictWithFlask(req.file),
    fetchModelInfo(),
  ]);

  const prediction = await Prediction.create({
    user: req.session.userId,
    image: {
      data: req.file.buffer,
      contentType: req.file.mimetype,
      fileName: req.file.originalname,
      size: req.file.size,
    },
    crop: predictionResult.crop,
    disease: predictionResult.disease,
    confidence: predictionResult.confidence,
    isHealthy: predictionResult.is_healthy,
    topPredictions: (predictionResult.top_3_predictions ?? []).map((item) => ({
      disease: item.disease,
      crop: item.crop,
      confidence: item.confidence,
      rawLabel: item.raw_label,
    })),
    modelName: modelInfo.model_name,
    modelFile: modelInfo.model_file,
    datasetName: modelInfo.dataset_name,
    inferenceTimeMs: predictionResult.inference_time_ms,
  });

  res.status(201).json(serializePrediction(prediction));
});

router.delete("/:id", async (req, res) => {
  const deleted = await Prediction.findOneAndDelete({
    _id: req.params.id,
    user: req.session.userId,
  });

  if (!deleted) {
    res.status(404).json({ error: "Prediction not found." });
    return;
  }

  res.json({ ok: true });
});

router.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    res.status(400).json({ error: error.message });
    return;
  }

  res.status(500).json({ error: "Unexpected prediction error." });
});

export default router;
