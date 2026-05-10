import mongoose from "mongoose";

const rankedPredictionSchema = new mongoose.Schema(
  {
    disease: String,
    crop: String,
    confidence: Number,
    rawLabel: String,
  },
  { _id: false },
);

const predictionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    image: {
      data: Buffer,
      contentType: String,
      fileName: String,
      size: Number,
    },
    crop: String,
    disease: String,
    confidence: Number,
    isHealthy: Boolean,
    topPredictions: [rankedPredictionSchema],
    modelName: String,
    modelFile: String,
    datasetName: String,
    inferenceTimeMs: Number,
  },
  {
    timestamps: true,
  },
);

export const Prediction =
  mongoose.models.Prediction || mongoose.model("Prediction", predictionSchema);
