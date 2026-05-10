import { Router } from "express";
import { fetchModelInfo } from "../services/flaskClient.js";

const router = Router();

const architectureImages = [
  {
    title: "Vision Transformer Backbone",
    path: "/architecture/01. Vision Transformer for feature extraction.png",
  },
  {
    title: "Custom Transformer Encoder",
    path: "/architecture/02. Custom Transformer Encoder workflow diagram.png",
  },
  {
    title: "Capsule Network",
    path: "/architecture/03. Capsule network architecture flowchart.png",
  },
  {
    title: "Hybrid Model Architecture",
    path: "/architecture/04. Hybrid model architecture flowchart diagram.png",
  },
  {
    title: "Federated Averaging Diagram",
    path: "/architecture/05. Federated averaging diagram in action.png",
  },
  {
    title: "Training Process",
    path: "/architecture/06. Training Process.png",
  },
  {
    title: "Full Architecture",
    path: "/architecture/07. Full Archi.png",
  },
];

router.get("/", async (_req, res) => {
  try {
    const modelInfo = await fetchModelInfo();
    res.json({
      ...modelInfo,
      architectureImages,
    });
  } catch (error) {
    res
      .status(502)
      .json({ error: error instanceof Error ? error.message : "Could not load model info." });
  }
});

export default router;
