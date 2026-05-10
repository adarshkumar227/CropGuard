# Final Project Report

## Title Page

**Project Title:** Crop Guard: Hybrid Vision Transformer and Capsule Network Based Plant Disease Detection with MERN Deployment

**Student Name:** `[Enter Student Name]`  
**Register No.:** `[Enter Register Number]`  
**Course / Department:** `[Enter Course or Department]`  
**Institution:** `[Enter College / University Name]`  
**Submitted To:** `[Enter Professor Name]`  
**Submission Date:** April 2026

**Project Basis Used for This Report**

- Deep-learning notebook: `C:\Users\adars\Documents\DL\newcrops_withPred.ipynb`
- Saved model file: `C:\Users\adars\Documents\DL\plant_disease_model.pth`
- Deployed project workspace: `F:\Dataset\modern-mern-crop-diagnosis`

---

## 1. Abstract

Crop diseases reduce agricultural productivity, lower crop quality, and create financial loss for farmers. Manual disease identification is time-consuming and often depends on expert knowledge that may not always be available in time. This project addresses that problem by building a deep-learning-based plant disease detection system and deploying it through a farmer-friendly full-stack web application called **Crop Guard**.

The core deep-learning model is derived from the notebook `newcrops_withPred.ipynb`, which combines a **Vision Transformer (ViT) backbone**, a **custom Transformer encoder**, and a **Capsule Network classifier** to form a hybrid architecture for plant disease recognition. The notebook experiment uses the PlantVillage dataset, resizes all images to `224 x 224`, and trains the model with PyTorch on GPU. During notebook execution, the system reached a **best tracked validation accuracy of 96.23%**, while the first 5-epoch training stage ended at **96.18% validation accuracy**. The model was then integrated into a real deployed application using a **React frontend**, **Node.js/Express backend**, **MongoDB database**, and a **Flask-based ML inference API**.

The final deployed system allows farmers to register, log in, upload crop leaf images, receive disease predictions with confidence scores and top-3 alternatives, and store prediction history in MongoDB. In live testing, the deployed system correctly identified the sample leaf as **Cherry (including sour) - Powdery mildew** with **99.81% confidence**, closely matching the notebook output of **99.90%**. The project demonstrates that hybrid transformer-capsule architectures can be effectively deployed in a practical agricultural decision-support application.

---

## 2. Introduction

### 2.1 Background

Plant diseases are a major challenge in agriculture because they directly affect yield, product quality, and the economic stability of farmers. In many cases, disease symptoms appear on leaves before they become severe, which makes image-based diagnosis a useful early detection strategy. Traditional approaches rely on visual inspection by agricultural experts, but this is not always scalable, fast, or accessible.

Recent progress in deep learning and computer vision has made automated disease recognition possible using leaf images. Convolutional neural networks have been widely used for this purpose, but transformer-based models and capsule-based models provide additional benefits such as better global feature extraction and stronger representation of part-whole relationships. This project explores those advantages by combining transformer and capsule ideas into a single hybrid model.

### 2.2 Problem Statement

The problem addressed in this project is:

> How can a real web-based system accurately detect plant leaf diseases from uploaded images and provide farmers with fast, stored, and interpretable predictions?

### 2.3 Objectives

The main objectives of the project are:

- To build a plant disease detection model using the deep-learning workflow defined in `newcrops_withPred.ipynb`.
- To use the PlantVillage dataset for multi-class disease classification.
- To study and combine two important algorithms: **Vision Transformer** and **Capsule Network**.
- To integrate the saved model into a real MERN-based web application.
- To store user accounts, sessions, uploaded images, and prediction history in MongoDB.
- To provide a usable farmer-facing system with registration, login, prediction, history, and model information pages.

---

## 3. Dataset Description

### 3.1 Dataset Source

The notebook uses the **PlantVillage** dataset through a Kaggle dataset bundle:

- Kaggle dataset path detected in the notebook: `/kaggle/input/datasets/mohitsingh1804/plantvillage/PlantVillage/val`
- Deep-learning notebook source: `newcrops_withPred.ipynb`

### 3.2 Dataset Characteristics Used in the Notebook Run

The notebook execution logs show the following:

| Item | Value |
|---|---:|
| Dataset used in notebook run | PlantVillage |
| Folder detected by notebook | `PlantVillage/val` |
| Total classes loaded | 38 |
| Total images loaded | 10,861 |
| Crop species represented | 14 |
| Input image size | `224 x 224` |
| Internal train split | 8,688 images |
| Internal validation split | 2,173 images |

### 3.3 Crop Categories

The deployed model covers 14 crop groups:

- Apple
- Blueberry
- Cherry (including sour)
- Corn (maize)
- Grape
- Orange
- Peach
- Pepper, bell
- Potato
- Raspberry
- Soybean
- Squash
- Strawberry
- Tomato

### 3.4 Disease Coverage

The complete label space contains **38 classes**, including both healthy and diseased leaves. Example disease classes include:

- Apple scab
- Black rot
- Cedar apple rust
- Powdery mildew
- Early blight
- Late blight
- Leaf mold
- Septoria leaf spot
- Yellow leaf curl virus
- Healthy leaf classes for multiple crops

### 3.5 Important Experimental Note

The notebook dynamically detected the `PlantVillage/val` directory and then performed its own `80/20` random split for training and validation. Therefore, this report reflects the **exact setup used in the provided notebook**, not a separately reconstructed train/validation directory arrangement.

---

## 4. Data Preprocessing

The preprocessing pipeline implemented in the notebook is simple and reproducible.

### 4.1 Image Preparation

Each image is preprocessed using:

- `Resize((224, 224))`
- `ToTensor()`

No explicit normalization or data augmentation steps were applied in the provided notebook. This makes the pipeline straightforward, but it also leaves room for future improvement.

### 4.2 Dataset Loading

The dataset is loaded using:

- `torchvision.datasets.ImageFolder`

This automatically maps folder names to class labels.

### 4.3 Data Splitting

The notebook performs:

- `80%` training split
- `20%` validation split

using `random_split`.

### 4.4 DataLoader Configuration

| Parameter | Value |
|---|---:|
| Batch size | 32 |
| Shuffle | `True` for training, `False` for validation |
| Workers | 2 |

### 4.5 Device Selection

The notebook selected:

- `cuda`

This indicates that the training run was executed on GPU in the Kaggle environment.

---

## 5. Methodology

The project is centered around a **hybrid model**. However, the two main algorithms that define the core methodology are:

- **Algorithm 1: Vision Transformer (ViT)**
- **Algorithm 2: Capsule Network (CapsNet)**

Between them, a custom Transformer encoder is used as a feature-refinement stage.

![Hybrid model pipeline](report-assets/hybrid-model-pipeline.png)

*Figure 1. Hybrid deep-learning pipeline used in the project, extracted from the notebook design and mapped to the deployed inference service.*

### 5.1 Algorithm 1: Vision Transformer (ViT)

The notebook uses a pretrained ViT backbone:

- Model family: `vit_base_patch16_224`
- Library: `timm`

The ViT is responsible for extracting high-level global visual features from the leaf image. Unlike traditional CNNs that focus mainly on local receptive fields, the transformer backbone can capture long-range relationships across image patches. This is useful in plant disease detection because disease patterns often involve global color variation, distributed lesions, and texture changes across the whole leaf.

In the notebook, the classification head of the pretrained ViT is removed and replaced with:

- `nn.Identity()`

This allows the ViT to act as a pure feature extractor. The output feature vector is then passed to the next stage.

### 5.2 Intermediate Refinement: Custom Transformer Encoder

After ViT feature extraction, the notebook introduces a custom transformer encoder:

- `d_model = 768`
- `nhead = 8`
- `num_layers = 2`
- `batch_first = True`

This block refines the feature representation before classification. Since the notebook passes the ViT output as a single sequence token after unsqueezing, the custom encoder acts as a learnable refinement block over the extracted representation.

### 5.3 Algorithm 2: Capsule Network (CapsNet)

The second main algorithm is the Capsule Network stage, implemented using:

- `PrimaryCaps`
- `ClassCaps`

The purpose of this stage is to map feature vectors into capsule representations that preserve more structural information than a plain fully connected classifier. The notebook design uses:

- `32` primary capsules
- `8` dimensions per capsule
- `38` class capsules for final disease classes

The final class score is derived from the norm of the class capsule vectors.

### 5.4 Proposed Hybrid Architecture

The final deep-learning model implemented in the notebook is:

**ViT Backbone -> Custom Transformer -> PrimaryCaps -> ClassCaps**

This design attempts to combine:

- ViT strength in global feature extraction
- Transformer strength in contextual feature refinement
- Capsule strength in class-wise structured representation

### 5.5 Federated Learning Note

The notebook also contains a `federated_avg(models)` function. This demonstrates awareness of federated averaging concepts, but the deployed system currently performs **centralized inference**, not live multi-client federated training. Therefore:

- Federated averaging is part of the exploratory methodology in the notebook.
- It is not part of the runtime prediction path of the deployed web application.

---

## 6. Implementation Details

### 6.1 Training Environment From the Notebook

The notebook metadata indicates the following environment:

| Item | Value |
|---|---|
| Notebook platform | Kaggle |
| GPU | NVIDIA Tesla T4 |
| Language | Python 3.12 |
| Framework | PyTorch |
| Supporting libraries | torchvision, timm, NumPy, Matplotlib, Seaborn, scikit-learn, tqdm |

### 6.2 Deployed Application Stack

The final working system is deployed as a multi-service application:

| Layer | Technology Used |
|---|---|
| Frontend | React + Vite |
| Backend API | Node.js + Express |
| Database | MongoDB + MongoDB Compass |
| Session management | `express-session` + `connect-mongo` |
| ML inference API | Flask |
| Deep-learning framework | PyTorch |
| Image handling | Pillow |

### 6.3 System Architecture

![System architecture](report-assets/system-architecture.png)

*Figure 2. End-to-end system architecture of the deployed Crop Guard application.*

### 6.4 Hyperparameters and Model Settings

| Parameter | Value |
|---|---:|
| Input size | `224 x 224` |
| Batch size | 32 |
| Optimizer | Adam |
| Learning rate | `1e-4` |
| Loss function | Cross-Entropy Loss |
| Initial training epochs | 5 |
| Tracked fine-tuning epochs | 5 |
| ViT output dimension | 768 |
| Transformer heads | 8 |
| Transformer encoder layers | 2 |
| Primary capsules | 32 |
| Capsule dimension | 8 |
| Output classes | 38 |
| Top-k predictions returned | 3 |

### 6.5 Saved Model Details

The deployed model is loaded from:

- `C:\Users\adars\Documents\DL\plant_disease_model.pth`

Measured deployment-related characteristics:

| Item | Value |
|---|---:|
| Model file size | `388,479,985` bytes |
| Approximate file size | `370.48 MiB` |
| Total parameters | `97,101,312` |
| Trainable parameters | `97,101,312` |

### 6.6 Authentication and Data Storage

The deployed MERN application includes:

- Farmer registration page
- Farmer login page
- Session-based authentication
- Protected dashboard routes
- MongoDB storage for user accounts
- MongoDB storage for uploaded images and prediction history

Each prediction record stores:

- user reference
- uploaded image buffer
- content type and file name
- crop name
- disease name
- confidence score
- top-3 predictions
- model name and model file
- inference time
- timestamp

---

## 7. Results and Evaluation

### 7.1 Training Results From Notebook Execution

The notebook contains two consecutive training stages:

- **Stage 1:** Initial 5-epoch training
- **Stage 2:** Additional tracked fine-tuning for 5 more epochs

### 7.2 Stage 1 Results

| Epoch | Train Accuracy (%) | Validation Accuracy (%) |
|---:|---:|---:|
| 1 | 84.28 | 91.81 |
| 2 | 95.20 | 95.40 |
| 3 | 96.26 | 94.16 |
| 4 | 96.12 | 94.34 |
| 5 | 97.71 | 96.18 |

**Observation:** The first stage shows rapid learning. Validation accuracy reached **96.18%** by epoch 5.

### 7.3 Stage 2 Results

| Epoch | Train Accuracy (%) | Validation Accuracy (%) |
|---:|---:|---:|
| 1 | 96.87 | 92.18 |
| 2 | 97.15 | 95.21 |
| 3 | 97.50 | 96.23 |
| 4 | 97.34 | 94.71 |
| 5 | 98.72 | 94.39 |

**Observation:** The best tracked validation performance observed in the second stage was **96.23%** at epoch 3. However, validation accuracy dropped afterward while training accuracy continued to increase, suggesting **overfitting** during extended training.

### 7.4 Training Graphs

![Notebook accuracy graph](report-assets/accuracy-graph.png)

*Figure 3. Accuracy graph exported from the notebook's tracked training cell.*

![Combined training progress](report-assets/hybrid-training-progress.png)

*Figure 4. Combined visualization of both training stages across notebook execution.*

### 7.5 Confusion Matrix Evaluation

The notebook generated two confusion-matrix views:

- full normalized confusion matrix
- top-10 class confusion matrix for clearer class-level interpretation

![Normalized confusion matrix](report-assets/confusion-matrix-normalized.png)

*Figure 5. Normalized confusion matrix generated from validation predictions.*

![Top-10 confusion matrix](report-assets/confusion-matrix-top10.png)

*Figure 6. Top-10 class confusion matrix for presentation-ready interpretation.*

### 7.6 Interpretation of Confusion Matrix

The confusion matrices show a strong diagonal trend, which indicates that the model correctly classifies most validation samples into the correct class. While the notebook does not export per-class precision, recall, or F1-score values, the visual structure suggests:

- generally strong class separability
- good performance on major disease categories
- some expected confusion among visually similar disease classes

### 7.7 Sample Prediction in the Notebook

The notebook’s uploaded-image prediction cell produced the following result:

| Item | Notebook Output |
|---|---|
| Plant | Cherry (including sour) |
| Condition | Powdery mildew |
| Status | Disease Detected |
| Confidence | 99.90% |

![Notebook sample prediction](report-assets/notebook-prediction-visual.png)

*Figure 7. Sample notebook prediction result for the uploaded leaf image.*

### 7.8 Deployed Web-App Prediction Result

The same exported sample leaf image was used in the deployed web application. The live system predicted:

| Item | Deployed Web Result |
|---|---|
| Crop | Cherry (including sour) |
| Disease | Cherry (including sour) - Powdery mildew |
| Confidence | 99.81% |
| Top-2 alternative labels | Tomato - Leaf Mold, Tomato - Septoria leaf spot |

This close match between notebook output and deployed output confirms that the saved model integration is working correctly.

![Top-3 prediction chart](report-assets/sample-inference-top3.png)

*Figure 8. Confidence distribution for the top-3 classes predicted by the deployed model on the sample leaf image.*

### 7.9 Inference Runtime

The project was evaluated in two practical ways:

| Runtime Observation | Measured Value |
|---|---:|
| End-to-end web request captured in UI | `2012.87 ms` |
| Warmed ML API average across 3 direct runs | `304.18 ms` |
| Warmed ML API run 1 | `449.36 ms` |
| Warmed ML API run 2 | `232.67 ms` |
| Warmed ML API run 3 | `230.51 ms` |

**Interpretation:** The first end-to-end call is slower because it includes service overhead and early model execution cost. After warmup, the ML API responds much faster.

### 7.10 Key Findings From Evaluation

- The model achieved **high validation accuracy**, peaking at **96.23%**.
- The deployed system reproduced the notebook prediction correctly.
- The hybrid model showed excellent confidence on the sample leaf (`99.81%` in the deployed app).
- Extended fine-tuning after the best validation point led to mild overfitting.
- The deployed system is practically usable, with warmed inference time around a few hundred milliseconds.

---

## 8. Comparative Analysis

The report guidelines require comparison between two algorithms. In this project, the two central algorithms are **Vision Transformer** and **Capsule Network**. The project’s final model combines both rather than using them as isolated standalone deployed models.

### 8.1 Comparison Between ViT and Capsule Network

| Aspect | Vision Transformer (ViT) | Capsule Network (CapsNet) |
|---|---|---|
| Main role in this project | Global feature extraction | Structured class representation and final classification |
| Input handled | Image patches / visual token representation | Learned feature vectors from earlier layers |
| Main strength | Captures long-range dependencies and whole-image context | Preserves richer part-whole relationships |
| Weakness | Can require high-quality features and strong training stability | More complex routing-like behavior and higher design complexity |
| Suitability for leaf disease analysis | Strong for texture, color, and distributed lesion patterns | Useful for class-level structural discrimination |
| Position in final pipeline | First major module | Final classifier stage |

### 8.2 Why the Hybrid Model Was Chosen

The project does not rely on ViT alone or CapsNet alone. Instead, it combines the strengths of both:

- ViT extracts global disease patterns from the full leaf.
- The custom transformer refines those features.
- The capsule network converts refined features into class-specific disease evidence.

### 8.3 Practical Comparative Insight

From the notebook behavior and deployment outcome, the hybrid design offers a useful balance:

- The transformer side provides strong feature quality.
- The capsule side provides sharper final class discrimination.
- The final model performs well enough for practical web deployment and presentation use.

### 8.4 Limitation of the Comparison

The provided notebook does **not** save separate standalone benchmark results for:

- pure ViT-only classifier
- pure CapsNet-only classifier

Therefore, the comparison in this report is based on:

- the role of each algorithm in the final architecture
- the observed performance of the combined hybrid system
- architectural reasoning supported by literature

This is the most academically honest interpretation of the supplied deep-learning file.

---

## 9. Application Snapshots

The following screenshots were captured from the running deployed system.

### 9.1 Farmer Registration Page

![Register page](report-assets/screenshots/01-register-page.png)

*Figure 9. Farmer registration interface with light/dark/system theme toggle.*

### 9.2 Farmer Login Page

![Login page](report-assets/screenshots/02-login-page.png)

*Figure 10. Login page for registered farmers.*

### 9.3 Dashboard Page

![Dashboard page](report-assets/screenshots/03-dashboard-page.png)

*Figure 11. Dashboard showing account information, model details, latest prediction, and stored statistics.*

### 9.4 Model Information Page

![Model page](report-assets/screenshots/04-model-page.png)

*Figure 12. Model page displaying model metadata and architecture images used for explanation and presentation.*

### 9.5 Prediction Result Page

![Prediction page](report-assets/screenshots/05-prediction-result-page.png)

*Figure 13. Live prediction page showing uploaded leaf image, predicted disease, confidence, inference time, and top-3 classes.*

### 9.6 Prediction History Page

![History page](report-assets/screenshots/06-history-page.png)

*Figure 14. MongoDB-backed prediction history page with stored images and results.*

---

## 10. Conclusion

This project successfully demonstrates a complete deep-learning-to-web deployment pipeline for plant disease detection. The notebook `newcrops_withPred.ipynb` provides a hybrid model that combines a Vision Transformer backbone, a custom transformer encoder, and a capsule-based classifier. The model achieved strong validation performance during training, with a best tracked validation accuracy of **96.23%**.

The saved model was integrated into a real MERN-based application with authentication, MongoDB storage, and Flask inference. The deployed system produced a correct real prediction for the test leaf image and closely matched the notebook’s original output. From an academic and practical perspective, the project satisfies both machine-learning and software-integration goals:

- real deep-learning inference
- real database-backed prediction storage
- real farmer login and session handling
- clear and presentable architecture for viva and demonstration

Overall, the project shows that hybrid transformer-capsule models can be effectively applied to agricultural disease detection and deployed as a usable decision-support tool.

---

## 11. Future Work

The project can be improved further in the following ways:

- Add image normalization and data augmentation to improve robustness.
- Use the dedicated training and validation folders from the full PlantVillage structure instead of dynamically selecting the `val` directory.
- Save the **best validation checkpoint** automatically instead of the final epoch checkpoint.
- Add early stopping to reduce overfitting in extended training.
- Compute precision, recall, F1-score, and ROC-style analysis where applicable.
- Benchmark the hybrid model against standalone CNN, ViT-only, and CapsNet-only baselines.
- Add explainability methods such as Grad-CAM or attention visualization.
- Extend the system to support multilingual farmer guidance and treatment recommendations.
- Implement real federated training rounds if distributed privacy-preserving experiments are required later.
- Optimize the model for lighter edge deployment on mobile devices.

---

## 12. References

Dosovitskiy, A., Beyer, L., Kolesnikov, A., Weissenborn, D., Zhai, X., Unterthiner, T., Dehghani, M., Minderer, M., Heigold, G., Gelly, S., Uszkoreit, J., & Houlsby, N. (2021). *An image is worth 16x16 words: Transformers for image recognition at scale*. *International Conference on Learning Representations*. https://arxiv.org/abs/2010.11929

Hughes, D. P., & Salathé, M. (2015). *An open access repository of images on plant health to enable the development of mobile disease diagnostics*. arXiv. https://arxiv.org/abs/1511.08060

McMahan, B., Moore, E., Ramage, D., Hampson, S., & Arcas, B. A. y. (2017). *Communication-efficient learning of deep networks from decentralized data*. *Proceedings of the 20th International Conference on Artificial Intelligence and Statistics, 54*, 1273-1282. https://proceedings.mlr.press/v54/mcmahan17a.html

MongoDB, Inc. (n.d.). *MongoDB Compass documentation*. https://www.mongodb.com/docs/compass/

Pallets. (n.d.). *Flask documentation*. https://flask.palletsprojects.com/en/stable/

PyTorch Contributors. (n.d.). *PyTorch documentation*. https://docs.pytorch.org/docs/stable/index.html

Sabour, S., Frosst, N., & Hinton, G. E. (2017). *Dynamic routing between capsules*. *Advances in Neural Information Processing Systems, 30*. https://arxiv.org/abs/1710.09829

Singh, M. (n.d.). *PlantVillage* [Data set]. Kaggle. https://www.kaggle.com/datasets/mohitsingh1804/plantvillage

Vaswani, A., Shazeer, N., Parmar, N., Uszkoreit, J., Jones, L., Gomez, A. N., Kaiser, L., & Polosukhin, I. (2017). *Attention is all you need*. *Advances in Neural Information Processing Systems, 30*. https://arxiv.org/abs/1706.03762

Wightman, R. (n.d.). *timm: PyTorch image models* [Computer software]. GitHub. https://github.com/huggingface/pytorch-image-models

---

## 13. Report Notes

- This report is based directly on the provided notebook execution, saved model, and the deployed local application.
- Student identification details were not available in the workspace, so placeholders were inserted on the title page.
- All screenshots and generated figures are stored locally inside the `report-assets` folder for easy reuse in presentation slides or PDF export.
