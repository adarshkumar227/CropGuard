<<<<<<< HEAD
# 🌿 Crop Disease Detection System

A full-stack MERN web application for AI-powered plant disease detection using Federated Learning. Built with React, Node.js, Express, MongoDB, and Flask (ML API).

![Project Status](https://img.shields.io/badge/Status-Complete-green)
![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue)
![License](https://img.shields.io/badge/License-MIT-yellow)

---

## 📋 Table of Contents

- [Project Overview](#-project-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Prerequisites](#-prerequisites)
- [Project Structure](#-project-structure)
- [Installation Guide](#-installation-guide)
  - [Step 1: Clone the Repository](#step-1-clone-the-repository)
  - [Step 2: Install Root Dependencies](#step-2-install-root-dependencies)
  - [Step 3: Setup Backend (Node.js + Express + MongoDB)](#step-3-setup-backend-nodejs--express--mongodb)
  - [Step 4: Setup ML Server (Flask)](#step-4-setup-ml-server-flask)
  - [Step 5: Setup Frontend (React)](#step-5-setup-frontend-react)
- [Environment Variables](#-environment-variables)
- [Running the Application](#-running-the-application)
- [API Endpoints](#-api-endpoints)
- [Database Collections](#-database-collections)
- [Frontend Pages](#-frontend-pages)
- [Troubleshooting](#-troubleshooting)
- [Screenshots](#-screenshots)
- [License](#-license)

---

## 🌱 Project Overview

This is a **Full Stack Web Application** for crop disease detection. Farmers can upload photos of plant leaves, and the AI backend analyzes them to detect whether the plant is healthy or diseased.

### Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   React UI      │────▶│  Node.js API    │────▶│  Flask ML API   │
│   (Port 3000)   │     │  (Port 5000)    │     │  (Port 8000)    │
└─────────────────┘     └─────────────────┘     └─────────────────┘
                               │
                               ▼
                        ┌─────────────────┐
                        │    MongoDB      │
                        │   (Database)    │
                        └─────────────────┘
```

---

## ✨ Features

### Frontend (React)
- 📸 **Image Upload** - Drag & drop or click to upload leaf images
- 📊 **Dashboard** - Real-time statistics and analytics
- 📈 **FL Dashboard** - Federated Learning training progress charts
- 🏆 **Model Comparison** - Compare different AI models
- 📋 **History** - View past predictions with pagination
- 🌐 **Responsive Design** - Works on desktop and mobile

### Backend (Node.js + Express)
- RESTful API with 12+ endpoints
- File upload handling with Multer
- MongoDB integration with Mongoose
- External API integration with Flask
- Error handling and validation

### Database (MongoDB)
- 4 Collections: Predictions, FL Rounds, Models, Farm Statistics
- Aggregation pipelines for analytics
- Pagination support

### ML Server (Flask)
- AI model inference
- Image preprocessing
- Disease classification

---

## 🛠 Tech Stack

### Frontend
- **React 18** - UI Library
- **Vite** - Build Tool
- **Tailwind CSS** - Styling
- **React Router** - Navigation
- **Recharts** - Data Visualization
- **React Dropzone** - File Upload
- **React Icons** - Icon Library
- **Axios** - HTTP Client

### Backend
- **Node.js** - Runtime
- **Express** - Web Framework
- **Mongoose** - MongoDB ODM
- **Multer** - File Upload
- **CORS** - Cross-Origin
- **Morgan** - Logging
- **Axios** - HTTP Client

### ML Server
- **Flask** - Python Web Framework
- **TensorFlow/PyTorch** - Deep Learning
- **Pillow** - Image Processing
- **NumPy** - Numerical Operations

### Database
- **MongoDB** - NoSQL Database

---

## 📌 Prerequisites

Before starting, make sure you have:

| Software | Version | Required |
|----------|---------|----------|
| Node.js | 18.x or higher | ✅ |
| npm | 9.x or higher | ✅ |
| Python | 3.10 or higher | ✅ |
| pip | 23.x or higher | ✅ |
| MongoDB | 6.0 or higher | ✅ |
| Git | 2.x or higher | ✅ |

### Optional (for cloud database)
- MongoDB Atlas account (for cloud storage)

---

## 📂 Project Structure

```
crop-disease-detection/
├── README.md                 # This file
├── package.json              # Root package.json
│
├── client/                   # React Frontend
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── components/       # Reusable components
│   │   │   ├── Navbar.tsx
│   │   │   ├── Footer.tsx
│   │   │   ├── StatCard.tsx
│   │   │   ├── ImageUploader.tsx
│   │   │   ├── LoadingSpinner.tsx
│   │   │   ├── ResultCard.tsx
│   │   │   ├── ConfidenceBar.tsx
│   │   │   ├── HistoryCard.tsx
│   │   │   ├── Pagination.tsx
│   │   │   ├── AccuracyChart.tsx
│   │   │   └── FarmChart.tsx
│   │   ├── pages/           # Page components
│   │   │   ├── Home.tsx
│   │   │   ├── Predict.tsx
│   │   │   ├── FLDashboard.tsx
│   │   │   ├── ModelComparison.tsx
│   │   │   ├── History.tsx
│   │   │   └── About.tsx
│   │   ├── utils/           # Utility functions
│   │   │   └── api.ts
│   │   ├── App.tsx          # Main App component
│   │   ├── main.tsx         # Entry point
│   │   └── index.css        # Global styles
│   ├── package.json
│   ├── tailwind.config.js
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── server/                  # Express Backend
│   ├── config/
│   │   └── db.js            # MongoDB connection
│   ├── models/              # Mongoose schemas
│   │   ├── Prediction.js
│   │   ├── FLRound.js
│   │   ├── Model.js
│   │   └── FarmStat.js
│   ├── routes/              # API routes
│   │   ├── predict.js
│   │   ├── history.js
│   │   ├── flRounds.js
│   │   ├── models.js
│   │   ├── farms.js
│   │   └── stats.js
│   ├── middleware/          # Custom middleware
│   │   ├── upload.js
│   │   └── errorHandler.js
│   ├── scripts/             # Seed scripts
│   │   ├── seedFLData.js
│   │   ├── seedModels.js
│   │   └── seedFarms.js
│   ├── uploads/             # Uploaded files
│   ├── server.js            # Entry point
│   ├── .env                 # Environment variables
│   └── package.json
│
└── ml-server/               # Flask ML API
    ├── flask_api.py         # Flask application
    ├── requirements.txt     # Python dependencies
    └── models/              # AI model files
        └── crop_disease.tflite
```

---

## 🔧 Installation Guide

### Step 1: Clone the Repository

```bash
# Clone the repository
git clone https://github.com/your-username/crop-disease-detection.git

# Navigate to project directory
cd crop-disease-detection
```

### Step 2: Install Root Dependencies

```bash
# Install root dependencies (if any)
npm install
```

### Step 3: Setup Backend (Node.js + Express + MongoDB)

```bash
# Navigate to server directory
cd server

# Install backend dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env file (see Environment Variables section below)
```

#### Install Backend Dependencies Manually:

```bash
npm install express mongoose cors dotenv multer axios morgan nodemon form-data
```

#### MongoDB Setup:

**Option A: Local MongoDB**
```bash
# Install MongoDB (Ubuntu/Debian)
sudo apt update
sudo apt install mongodb

# Start MongoDB
sudo systemctl start mongodb
sudo systemctl enable mongodb
```

**Option B: MongoDB Atlas (Cloud)**
1. Create account at [MongoDB Atlas](https://www.mongodb.com/cloud/atlas)
2. Create a new cluster (free tier)
3. Create database user
4. Get connection string
5. Update `.env` file with connection string

### Step 4: Setup ML Server (Flask)

```bash
# Navigate to ML server directory
cd ml-server

# Create virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Install Python dependencies
pip install -r requirements.txt

# Create models directory and add your AI model
mkdir -p models
# Place your crop_disease.tflite model here
```

#### ML Server Requirements (`requirements.txt`):

```
flask==3.0.0
flask-cors==4.0.0
tensorflow==2.15.0
pillow==10.1.0
numpy==1.26.2
werkzeug==3.0.1
```

### Step 5: Setup Frontend (React)

```bash
# Navigate to client directory
cd client

# Install frontend dependencies
npm install

# Install additional packages (if needed)
npm install react-router-dom axios recharts react-dropzone react-icons react-toastify date-fns
```

#### Install Frontend Dependencies Manually:

```bash
npm install react react-dom
npm install -D tailwindcss postcss autoprefixer vite @types/react @types/react-dom typescript

# Initialize Tailwind CSS
npx tailwindcss init -p
```

---

## 📝 Environment Variables

### Server (`.env`)

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Connection
MONGODB_URI=mongodb://localhost:27017/crop_disease_db
# Or use MongoDB Atlas:
# MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/crop_disease_db

# ML Server (Flask API)
FLASK_API_URL=http://localhost:8000

# Frontend URL (for CORS)
CLIENT_URL=http://localhost:3000

# Upload Configuration
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### Client (`.env` - optional)

```env
VITE_API_URL=http://localhost:5000/api
```

---

## 🚀 Running the Application

### Start MongoDB (Local)

```bash
# Start MongoDB service
sudo systemctl start mongodb

# Or if using MongoDB Compass/Atlas, ensure it's running
```

### Start Backend Server

```bash
# Navigate to server directory
cd server

# Start development server (with nodemon)
npm run dev

# Or start normally
node server.js
```

The backend server will start on `http://localhost:5000`

### Start ML Server (Flask)

```bash
# Navigate to ML server directory
cd ml-server

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Mac/Linux:
source venv/bin/activate

# Start Flask server
python flask_api.py
```

The ML server will start on `http://localhost:8000`

### Start Frontend (React)

```bash
# Navigate to client directory
cd client

# Start development server
npm run dev

# Or build for production
npm run build
```

The frontend will start on `http://localhost:5173` (Vite default)

---

## 🌐 API Endpoints

### Base URL: `http://localhost:5000/api`

#### Prediction Routes (`/api/predict`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/predict` | Upload image and get disease prediction |

#### History Routes (`/api/history`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/history` | Get all predictions (paginated) |
| GET | `/history/:id` | Get single prediction |
| DELETE | `/history/:id` | Delete prediction |

#### FL Routes (`/api/fl`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/fl/rounds` | Get FL training rounds |
| GET | `/fl/summary` | Get FL summary statistics |
| POST | `/fl/rounds` | Seed FL data |

#### Model Routes (`/api/models`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/models` | Get all model comparisons |
| POST | `/models` | Add new model data |

#### Farm Routes (`/api/farms`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/farms` | Get farm statistics |

#### Stats Routes (`/api/stats`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/stats/dashboard` | Get dashboard statistics |

---

## 🗄 Database Collections

### 1. `predictions`

```javascript
{
  _id: ObjectId,
  image_name: String,
  image_path: String,
  predicted_disease: String,
  confidence: Number,
  is_healthy: Boolean,
  top_3_predictions: [
    { disease: String, confidence: Number }
  ],
  inference_time_ms: Number,
  model_used: String,
  created_at: Date
}
```

### 2. `fl_rounds`

```javascript
{
  _id: ObjectId,
  round_number: Number,
  global_accuracy: Number,
  loss: Number,
  clients_participated: [Number],
  aggregation_method: String,
  privacy_epsilon: Number,
  learning_rate: Number,
  experiment_name: String,
  created_at: Date
}
```

### 3. `models`

```javascript
{
  _id: ObjectId,
  name: String,
  type: String,
  accuracy: Number,
  size_mb: Number,
  parameters: Number,
  inference_ms: Number,
  flops: Number,
  description: String,
  is_deployed: Boolean,
  created_at: Date
}
```

### 4. `farm_statistics`

```javascript
{
  _id: ObjectId,
  farm_name: String,
  farm_id: Number,
  crop_type: String,
  total_images: Number,
  num_classes: Number,
  class_distribution: Object,
  created_at: Date
}
```

---

## 📄 Frontend Pages

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Dashboard with statistics |
| `/predict` | Predict | Upload leaf image for analysis |
| `/fl-dashboard` | FL Dashboard | Training progress charts |
| `/models` | Model Comparison | Compare AI models |
| `/history` | History | Past predictions |
| `/about` | About | Project information |

---

## ❓ Troubleshooting

### Common Issues

#### 1. MongoDB Connection Error

```bash
# Error: MongoNetworkError
# Solution: Check if MongoDB is running
sudo systemctl status mongodb

# Or check connection string in .env
```

#### 2. CORS Error

```bash
# Error: CORS policy blocked
# Solution: Ensure CORS is configured in server.js
const cors = require('cors');
app.use(cors({
  origin: 'http://localhost:5173'
}));
```

#### 3. Flask API Not Responding

```bash
# Error: ML server unavailable
# Solution: Check if Flask is running on port 8000
# Try: http://localhost:8000/model-info
```

#### 4. File Upload Issues

```bash
# Error: Multer file filter
# Solution: Check file type and size limits in middleware/upload.js
```

#### 5. React Build Errors

```bash
# Clear node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Performance Tips

1. **Use MongoDB Atlas** for cloud database (better performance)
2. **Enable Compression** in Express: `app.use(compression())`
3. **Use Caching** with Redis for frequent API calls
4. **Optimize Images** before uploading (resize on client side)
5. **Lazy Loading** for React components

---

## 📸 Screenshots

### Home Page
```
┌─────────────────────────────────────────────────────────────┐
│  🌿 Crop Disease Detection System                          │
│  "AI-powered plant disease detection using                 │
│   Federated Learning"                                      │
│                                                             │
│  ┌─────────┐ ┌─────────┐ ┌─────────┐ ┌─────────┐          │
│  │Total    │ │Diseases │ │Avg      │ │Avg      │          │
│  │Scans    │ │Found    │ │Accuracy │ │Speed    │          │
│  │  156    │ │   23    │ │ 91.3%   │ │  48ms   │          │
│  └─────────┘ └─────────┘ └─────────┘ └─────────┘          │
│                                                             │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐       │
│  │ 📸 Scan      │ │ 📊 FL        │ │ 🔍 Compare  │       │
│  │ a Leaf       │ │ Dashboard    │ │ Models       │       │
│  └──────────────┘ └──────────────┘ └──────────────┘       │
└─────────────────────────────────────────────────────────────┘
```

### Predict Page
```
┌─────────────────────────────────────────────────────────────┐
│  ┌─────────────────────┐    ┌──────────────────────────┐  │
│  │                     │    │  RESULT                  │  │
│  │   Drop image       │    │  ⚠️ DISEASE DETECTED     │  │
│  │   here or          │    │                          │  │
│  │   browse           │    │  Tomato Early Blight     │  │
│  │                     │    │  ████████████░░ 94.2%    │  │
│  │  [🔍 Detect]       │    │  Speed: 45ms             │  │
│  └─────────────────────┘    └──────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
```

---

## 📄 License

This project is licensed under the MIT License.

---

## 👥 Authors

- **Student A** - Flask ML API, Model Comparison, About Page
- **Student B** - Express Backend, MongoDB, React Main Pages

---

## 🙏 Acknowledgments

- PlantVillage Dataset
- TensorFlow/PyTorch Community
- MERN Stack Documentation
- React, Node.js, MongoDB Teams

---

## 📞 Support

If you encounter any issues, please:

1. Check the [Troubleshooting](#troubleshooting) section
2. Search existing [GitHub Issues](https://github.com/your-username/crop-disease-detection/issues)
3. Create a new issue with detailed description

---

**Happy Farming! 🌾🚜**

Made with ❤️ for farmers worldwide
=======
# CropGuard
CropGuard is a website where farmers can check the severity of leaf with the help of AI models.
>>>>>>> b71ed3a6761024b33d4439de3c071419e731d52f
