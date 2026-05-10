export function serializePrediction(prediction) {
  return {
    id: prediction._id.toString(),
    imageName: prediction.image?.fileName ?? "leaf-image.jpg",
    imageUrl: `/api/predictions/${prediction._id}/image`,
    crop: prediction.crop ?? "",
    disease: prediction.disease ?? "",
    confidence: prediction.confidence ?? 0,
    isHealthy: Boolean(prediction.isHealthy),
    topPredictions: (prediction.topPredictions ?? []).map((item) => ({
      disease: item.disease,
      crop: item.crop,
      confidence: item.confidence,
      rawLabel: item.rawLabel,
    })),
    modelName: prediction.modelName ?? "",
    modelFile: prediction.modelFile ?? "",
    datasetName: prediction.datasetName ?? "",
    inferenceTimeMs: prediction.inferenceTimeMs ?? 0,
    createdAt: prediction.createdAt,
  };
}
