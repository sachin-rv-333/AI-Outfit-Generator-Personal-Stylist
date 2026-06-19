# StyleGen AI – Personalized Outfit Generator & Personal Stylist

StyleGen AI is a full-stack, production-ready AI application that helps users generate customized outfit suggestions and consult a digital fashion stylist. It is powered by a local **Ollama** LLM (Llama 3.1 8B) for complete data privacy, offline capabilities, and instant response times. 

## Features
1. **Authentication**: JWT-based secure session management (Sign Up, Sign In, automatic session persistence, and secure logout).
2. **Dashboard**: Modern SaaS layout displaying generated closet size, wardrobe favorites, style analytics, and quick-action gateways.
3. **Outfit Generator**: Tailor looks by inputting gender, age, budget tier, target weather, occasion, location, and preferred aesthetic.
4. **Closet History**: A personalized repository of bookmarked outfit lists, featuring a detailed parameter viewer modal and database removals.
5. **AI Stylist Chat**: An open dialogue workspace modeled after ChatGPT to ask color-matching, capsule wardrobe, or dress-code advice.
6. **Account Profile**: Manage account name, email addresses, and update secure passwords.

---

## Tech Stack
* **Frontend**: React.js (Vite), Tailwind CSS, React Router DOM, Axios, Lucide React
* **Backend**: Node.js, Express.js, MongoDB (Mongoose), JWT, bcryptjs
* **AI Model**: Ollama REST API (Model: `llama3.1:8b`)

---

## Getting Started

### 1. Prerequisites
Ensure you have the following installed on your system:
* **Node.js** (v18 or higher)
* **MongoDB** (running locally on port `27017` or using a MongoDB Atlas URI)
* **Ollama** (for running the local LLM)

### 2. Configure Ollama (Local AI)
1. Download and install Ollama from [ollama.com](https://ollama.com).
2. Start the Ollama daemon:
   ```bash
   ollama serve
   ```
3. Download the Llama 3.1 8B model:
   ```bash
   ollama pull llama3.1:8b
   ```
*(Note: If Ollama is offline or the model is not yet downloaded, StyleGen AI automatically falls back to an offline context-aware mock styling engine so the app remains fully functional and testable out of the box.)*

---

## Installation & Execution

### 1. Backend Setup
1. Navigate to the `server/` directory:
   ```bash
   cd server
   ```
2. The dependencies are already installed. If you need to re-install, run:
   ```bash
   npm install
   ```
3. Configure the environment variables in `server/.env`:
   ```env
   PORT=5000
   MONGO_URI=mongodb://127.0.0.1:27017/stylegen
   JWT_SECRET=stylegen_super_secure_jwt_token_secret_9988
   OLLAMA_API_URL=http://127.0.0.1:11434
   OLLAMA_MODEL=llama3.1:8b
   ```
4. Start the backend server in development mode (with hot-reload):
   ```bash
   npm run dev
   ```
   The backend will be running at `http://localhost:5000`.

### 2. Frontend Setup
1. Navigate to the `client/` directory:
   ```bash
   cd ../client
   ```
2. The dependencies are already installed. If you need to re-install, run:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The frontend will be running at `http://localhost:5173`. Open this URL in your web browser to start using StyleGen AI!

---

## Directory Structure
```
AI-Outfit-Generator-Personal-Stylist/
├── client/
│   ├── src/
│   │   ├── components/     # UI elements
│   │   ├── context/        # AuthContext session provider
│   │   ├── layouts/        # Dashboard layout with sidebar navigation
│   │   ├── pages/          # Login, Register, Dashboard, Generate, History, Chat, Profile
│   │   ├── routes/         # Protected and Public route elements
│   │   ├── services/       # Axios API client connection
│   │   ├── App.jsx         # App context container
│   │   ├── main.jsx        # App entry point
│   │   └── index.css       # Tailwind configuration and custom utility classes
│   ├── index.html          # HTML head metadata, fonts, and scripts
│   ├── tailwind.config.js  # Tailwind theme settings
│   └── postcss.config.js   # CSS builder postprocessor
├── server/
│   ├── config/             # Database connection setup
│   ├── controllers/        # Auth, Outfit, and Chat route controller logic
│   ├── middleware/         # protect middleware (JWT validation)
│   ├── models/             # Mongoose schemas (User, OutfitHistory, ChatHistory)
│   ├── routes/             # Express routing mapping
│   ├── services/           # Ollama API consumer (with context-aware mockup fallbacks)
│   ├── .env                # Port, Mongo URI, and Ollama configuration
│   └── server.js           # Server application startup entry point
└── README.md
```