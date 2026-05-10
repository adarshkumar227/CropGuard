from __future__ import annotations

import os
import re
import time
from functools import lru_cache
from pathlib import Path
from typing import Any

import timm
import torch
import torch.nn as nn
from PIL import Image
from torchvision import transforms

MODEL_PATH = Path(
    os.getenv(
        "MODEL_PATH",
        r"C:\Users\adars\Documents\DL\plant_disease_model.pth",
    )
).expanduser()

CLASS_NAMES = [
    "Apple___Apple_scab",
    "Apple___Black_rot",
    "Apple___Cedar_apple_rust",
    "Apple___healthy",
    "Blueberry___healthy",
    "Cherry_(including_sour)___Powdery_mildew",
    "Cherry_(including_sour)___healthy",
    "Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot",
    "Corn_(maize)___Common_rust_",
    "Corn_(maize)___Northern_Leaf_Blight",
    "Corn_(maize)___healthy",
    "Grape___Black_rot",
    "Grape___Esca_(Black_Measles)",
    "Grape___Leaf_blight_(Isariopsis_Leaf_Spot)",
    "Grape___healthy",
    "Orange___Haunglongbing_(Citrus_greening)",
    "Peach___Bacterial_spot",
    "Peach___healthy",
    "Pepper,_bell___Bacterial_spot",
    "Pepper,_bell___healthy",
    "Potato___Early_blight",
    "Potato___Late_blight",
    "Potato___healthy",
    "Raspberry___healthy",
    "Soybean___healthy",
    "Squash___Powdery_mildew",
    "Strawberry___Leaf_scorch",
    "Strawberry___healthy",
    "Tomato___Bacterial_spot",
    "Tomato___Early_blight",
    "Tomato___Late_blight",
    "Tomato___Leaf_Mold",
    "Tomato___Septoria_leaf_spot",
    "Tomato___Spider_mites Two-spotted_spider_mite",
    "Tomato___Target_Spot",
    "Tomato___Tomato_Yellow_Leaf_Curl_Virus",
    "Tomato___Tomato_mosaic_virus",
    "Tomato___healthy",
]

IMAGE_TRANSFORM = transforms.Compose(
    [
        transforms.Resize((224, 224)),
        transforms.ToTensor(),
    ]
)
TOP_K = 3


class ViTBackbone(nn.Module):
    def __init__(self) -> None:
        super().__init__()
        self.vit = timm.create_model("vit_base_patch16_224", pretrained=False)
        self.vit.head = nn.Identity()

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        return self.vit(x)


class CustomTransformer(nn.Module):
    def __init__(self, dim: int = 768) -> None:
        super().__init__()
        encoder_layer = nn.TransformerEncoderLayer(
            d_model=dim,
            nhead=8,
            batch_first=True,
        )
        self.transformer = nn.TransformerEncoder(encoder_layer, num_layers=2)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = x.unsqueeze(1)
        return self.transformer(x).squeeze(1)


class PrimaryCaps(nn.Module):
    def __init__(self, input_dim: int, num_capsules: int = 32, dim_capsule: int = 8):
        super().__init__()
        self.fc = nn.Linear(input_dim, num_capsules * dim_capsule)
        self.num_capsules = num_capsules
        self.dim_capsule = dim_capsule

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        out = self.fc(x)
        return out.view(-1, self.num_capsules, self.dim_capsule)


class ClassCaps(nn.Module):
    def __init__(
        self,
        num_capsules: int = 32,
        dim_capsule: int = 8,
        num_classes: int = len(CLASS_NAMES),
    ) -> None:
        super().__init__()
        self.W = nn.Parameter(
            torch.randn(1, num_capsules, num_classes, dim_capsule, dim_capsule)
        )

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = x.unsqueeze(2).unsqueeze(-1)
        u_hat = torch.matmul(self.W, x)
        s = u_hat.mean(dim=1)
        v = torch.norm(s, dim=-2)
        return v.squeeze(-1)


class HybridModel(nn.Module):
    def __init__(self, num_classes: int = len(CLASS_NAMES)) -> None:
        super().__init__()
        self.vit = ViTBackbone()
        self.transformer = CustomTransformer()
        self.primary_caps = PrimaryCaps(768)
        self.class_caps = ClassCaps(num_classes=num_classes)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        x = self.vit(x)
        x = self.transformer(x)
        x = self.primary_caps(x)
        return self.class_caps(x)


def _format_label(raw_label: str) -> tuple[str, str]:
    parts = raw_label.split("___", 1)
    crop = parts[0].replace("_", " ").replace(",", "").strip()
    disease = parts[1] if len(parts) > 1 else parts[0]
    disease = re.sub(r"\s+", " ", disease.replace("_", " ")).strip()
    disease = disease.replace("(including sour)", "").strip()
    crop = crop.replace("(maize)", "(Maize)")

    if disease.lower() == "healthy":
        return crop, f"{crop} - Healthy"

    return crop, f"{crop} - {disease}"


@lru_cache(maxsize=1)
def load_model() -> HybridModel:
    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Model file not found: {MODEL_PATH}")

    model = HybridModel(num_classes=len(CLASS_NAMES))
    state_dict = torch.load(MODEL_PATH, map_location="cpu")
    model.load_state_dict(state_dict)
    model.eval()
    return model


def predict_image(image: Image.Image) -> dict[str, Any]:
    start = time.perf_counter()
    model = load_model()

    if image.mode != "RGB":
        image = image.convert("RGB")

    image_tensor = IMAGE_TRANSFORM(image).unsqueeze(0)

    with torch.no_grad():
        logits = model(image_tensor)
        probabilities = torch.softmax(logits, dim=1)[0]
        top_values, top_indices = torch.topk(
            probabilities, k=min(TOP_K, len(CLASS_NAMES))
        )

    top_predictions = []
    for value, index in zip(top_values.tolist(), top_indices.tolist()):
        crop, disease = _format_label(CLASS_NAMES[index])
        top_predictions.append(
            {
                "crop": crop,
                "disease": disease,
                "confidence": round(value * 100, 2),
                "raw_label": CLASS_NAMES[index],
            }
        )

    primary = top_predictions[0]
    elapsed_ms = round((time.perf_counter() - start) * 1000, 2)

    return {
        "crop": primary["crop"],
        "disease": primary["disease"],
        "confidence": primary["confidence"],
        "is_healthy": "healthy" in primary["disease"].lower(),
        "top_3_predictions": top_predictions,
        "inference_time_ms": elapsed_ms,
        "model_used": "Hybrid ViT + Transformer + Capsule Network",
        "model_file": MODEL_PATH.name,
        "dataset_name": "PlantVillage",
        "warning": None
        if primary["confidence"] >= 40
        else "Low confidence result. Please upload a clearer leaf image.",
    }


def get_model_metadata() -> dict[str, Any]:
    _model = load_model()
    return {
        "model_name": "Hybrid ViT + Transformer + Capsule Network",
        "model_file": MODEL_PATH.name,
        "model_path": str(MODEL_PATH),
        "dataset_name": "PlantVillage",
        "classes": len(CLASS_NAMES),
        "input_size": "224x224",
        "framework": "PyTorch",
    }
