# Turf Booking Platform

---

## 📖 Overview

**Turf Booking Platform** is a modern, full‑stack web application that enables users to discover, book, and manage sports turfs effortlessly. It features an admin dashboard for turf owners to manage bookings, a real‑time chatbot powered by RAG for instant support, and a seamless authentication flow.

---

## ✨ Features

- **User‑Facing Booking Flow** – Browse available turfs, view slots, and confirm reservations.
- **Admin Dashboard** – Manage turfs, view bookings, generate brackets, and export reports.
- **AI‑Powered Chatbot** – Context‑aware assistance using Retrieval‑Augmented Generation (RAG).
- **Responsive UI** – Built with React, Vite, and vanilla CSS for a premium look and feel.
- **Secure Authentication** – JWT‑based flow with protected routes.
- **Realtime Updates** – Socket.io integration for live booking status changes.
- **Comprehensive Testing** – Jest & React Testing Library for unit & integration tests.

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite, JavaScript/JSX, CSS (vanilla) |
| **Backend** | Node.js, Express, Socket.io |
| **Database** | MongoDB (via Mongoose) |
| **Authentication** | JWT, bcrypt |
| **AI/Chatbot** | OpenAI API (RAG pipeline) |
| **CI/CD** | GitHub Actions (run tests, lint, deploy) |
| **Hosting** | Vercel / Render (frontend) + Render (backend) |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18
- **npm** (comes with Node) or **yarn**
- **MongoDB** instance (local or Atlas)
- **OpenAI API Key** (for the chatbot)

### Installation

```bash
# 1️⃣ Clone the repo
git clone https://github.com/KUSHITHA-GANESH/Turf_Booking_Platform.git
cd Turf_Booking_Platform

# 2️⃣ Install dependencies
npm install

# 3️⃣ Configure environment variables
cp .env.example .env
# Edit .env with your own values (see "Environment Variables" below)

# 4️⃣ Run the development server
npm run dev
```

The app will be available at `http://localhost:5173`.

---

## 📁 Project Structure

```
├─ src/                     # Front‑end source
│   ├─ components/          # Reusable UI components
│   ├─ context/             # React context providers (Auth, Booking, Admin)
│   ├─ pages/               # Page‑level components (Login, Admin, Booking)
│   ├─ services/            # API wrappers (chat, booking, auth)
│   ├─ hooks/               # Custom React hooks
│   ├─ mock/                # Mock data for local development
│   └─ firebase/            # Firebase init (if used)
├─ server/                  # Express backend
│   ├─ routes/              # API endpoints (auth, chat, booking)
│   ├─ services/            # Business logic (RAG, tool executor)
│   └─ middleware/          # Auth middleware, error handling
├─ public/                  # Static assets
├─ vite.config.ts           # Vite configuration
├─ package.json
└─ README.md                # ← You are here!
```

---

## ⚙️ Environment Variables

Create a `.env` file in the root (copy from `.env.example`). The most important keys are:

| Variable | Description |
|----------|-------------|
| `VITE_API_BASE_URL` | Base URL for the backend API (e.g., `http://localhost:5000/api`). |
| `VITE_GOOGLE_MAPS_KEY` | Google Maps API key for location autocomplete. |
| `MONGO_URI` | MongoDB connection string. |
| `JWT_SECRET` | Secret for signing JWT tokens. |
| `OPENAI_API_KEY` | Key for OpenAI services used by the chatbot. |
| `PORT` | Backend server port (default `5000`). |

---

## 📚 API Overview

### Auth
- `POST /api/auth/register` – Register a new user.
- `POST /api/auth/login` – Authenticate and receive a JWT.
- `GET /api/auth/me` – Retrieve current user profile (protected).

### Booking
- `GET /api/turfs` – List available turfs.
- `GET /api/turfs/:id/slots` – Get time slots for a specific turf.
- `POST /api/bookings` – Create a new booking (requires JWT).
- `GET /api/bookings/me` – List bookings for the logged‑in user.

### Admin
- `GET /api/admin/turfs` – Admin list of all turfs.
- `POST /api/admin/turfs` – Add a new turf.
- `PUT /api/admin/turfs/:id` – Update turf details.
- `DELETE /api/admin/turfs/:id` – Remove a turf.

### Chatbot (RAG)
- `POST /api/chat` – Send a user query; returns AI‑generated response.

---

## 🧪 Testing

```bash
# Run unit & integration tests
npm test
```

Coverage reports are generated in the `coverage/` folder.

---

## 🤝 Contributing

1. Fork the repository.
2. Create a feature branch:
   ```bash
   git checkout -b feature/awesome-feature
   ```
3. Make your changes, ensuring lint passes (`npm run lint`).
4. Write tests for new functionality.
5. Submit a Pull Request with a clear description.

Please follow the **Conventional Commits** format for commit messages.

---

## 📜 License

This project is licensed under the **MIT License** – see the [LICENSE](LICENSE) file for details.

---

## 📸 Screenshots (Optional)

*Add screenshots of the landing page, booking flow, admin dashboard, and chatbot here.*

---

## 🙏 Acknowledgements

- **OpenAI** – for the language model powering the chatbot.
- **Vite** – for the lightning‑fast development experience.
- **Socket.io** – enabling realtime communication.
- All open‑source libraries and contributors who made this project possible.

---

*Happy booking!*
