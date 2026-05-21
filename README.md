# 🏟️ TurfZone — Online Turf Booking Website

> A modern, fully responsive turf booking web application for football and cricket venues. Built as part of the **THENAM SOFTWARE SOLUTIONS** Web Developer Internship Program.

![TurfZone Banner](https://images.unsplash.com/photo-1574629810360-7efbbe195018?w=1200&q=80)

---

## 📋 Table of Contents

- [About the Project](#about-the-project)
- [Live Demo](#live-demo)
- [Features](#features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Week-wise Development Plan](#week-wise-development-plan)
- [Pages & Routes](#pages--routes)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Screenshots](#screenshots)
- [Contributing](#contributing)
- [Internship Details](#internship-details)
- [License](#license)

---

## 📖 About the Project

**TurfZone** solves a real problem faced by local turf owners and sports enthusiasts in India — the lack of a professional online booking system. Players currently rely on phone calls or WhatsApp messages to check availability and book slots, leading to confusion and double bookings.

TurfZone provides:
- A sleek, real-time slot booking experience
- Instant WhatsApp confirmations
- Multi-hour booking with conflict detection and auto-splitting
- Zero-backend operation using localStorage for prototyping

This project is developed as part of a **1-Month Online Web Developer Internship** at **THENAM SOFTWARE SOLUTIONS**.

---

## 🌐 Live Demo

> 🚀 **[View Live Site](https://turfzone.vercel.app)** *(Deploy link — update after Vercel deployment)*

---

## ✨ Features

### Core Features
- 🏠 **Landing Page** — Hero section with animated stats, gallery, pricing, testimonials, and FAQ
- 📅 **Slot Booking System** — Interactive time slot grid with date picker (6 AM – 10 PM)
- 🔀 **Multi-hour Booking** — Range selection with automatic conflict detection and slot splitting
- ⚽ **Sport Filter** — Switch between Football, Cricket, or All Sports
- ✅ **Booking Confirmation** — Confetti animation, summary card, and booking ID generation
- 📋 **My Bookings** — View and cancel all reservations stored locally
- 📞 **Contact Page** — Form, Google Maps embed, and turf info

### Advanced Features
- 💬 **WhatsApp Integration** — Floating chat button and booking share link
- 📄 **PDF Receipt** — Download booking confirmation as PDF using jsPDF
- 🌙 **Dark / Light Mode** — Toggle between themes
- 🔔 **Real-time Slot State** — Available / Selected / Booked with visual indicators
- ⚠️ **Conflict Warning System** — Auto-splits range if a booked slot blocks the selection
- 🎊 **Confetti on Confirmation** — canvas-confetti animation on booking success
- 📍 **Google Maps Embed** — Turf location embedded on contact page

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|-----------|
| Framework | React.js (Vite) |
| Styling | Tailwind CSS v3 |
| Routing | React Router DOM v6 |
| Animations | Framer Motion |
| Icons | Lucide React |
| Date Picker | react-datepicker |
| PDF Export | jsPDF |
| Confetti | canvas-confetti |
| Maps | Google Maps iframe embed |
| WhatsApp | WhatsApp URL API |
| Storage | localStorage (no backend) |
| Fonts | Google Fonts (Bebas Neue + DM Sans) |
| Deployment | Vercel / Netlify |
| Design Tool | Figma / Framer |
| Version Control | GitHub |

---

## 📁 Project Structure

```
turfzone/
├── public/
│   └── favicon.ico
├── src/
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── Footer.jsx
│   │   └── WhatsAppButton.jsx
│   ├── context/
│   │   ├── ThemeContext.jsx
│   │   └── BookingContext.jsx
│   ├── pages/
│   │   ├── Home.jsx
│   │   ├── Book.jsx
│   │   ├── Confirmation.jsx
│   │   ├── MyBookings.jsx
│   │   └── Contact.jsx
│   ├── data/
│   │   └── mockData.js
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── tailwind.config.js
├── vercel.json
├── package.json
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- [Git](https://git-scm.com/)

### Installation

1. **Clone the repository**

```bash
git clone https://github.com/your-username/turfzone.git
cd turfzone
```

2. **Install dependencies**

```bash
npm install
```

3. **Start the development server**

```bash
npm run dev
```

4. **Open in browser**

```
http://localhost:5173
```

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

---

## 📅 Week-wise Development Plan

This project follows the 4-week internship workflow defined by THENAM SOFTWARE SOLUTIONS.

### Week 1 — Research & UI Design
- [x] Research modern turf booking websites (TurfBooking.in, Kixar.in, TurfAura.com)
- [x] Understand turf business requirements
- [x] Design responsive UI/UX layouts in Figma
- [x] Create homepage, booking page, gallery, and pricing wireframes
- [x] Finalize mobile-responsive wireframes

### Week 2 — Frontend Development
- [x] Set up React + Vite project with Tailwind CSS
- [x] Build Navbar, Footer, WhatsApp button components
- [x] Develop Hero section, Pricing cards, Gallery grid
- [x] Add Framer Motion animations and responsive layouts
- [x] Implement BookingContext and ThemeContext

### Week 3 — Booking & Integrations
- [x] Build interactive time slot grid (6 AM – 10 PM)
- [x] Implement multi-hour range selection with conflict detection
- [x] Integrate WhatsApp direct booking URL
- [x] Add Google Maps iframe on Contact page
- [x] Build booking form, confirmation page, and My Bookings page

### Week 4 — Testing & Deployment
- [ ] Perform cross-browser testing and bug fixing
- [ ] Optimize performance (lazy loading, image compression)
- [ ] Push project to GitHub
- [ ] Deploy live on Vercel
- [ ] Submit final presentation and documentation

---

## 🗺️ Pages & Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Home | Landing page with hero, stats, gallery, pricing, testimonials, FAQ |
| `/book` | Book a Slot | Sport filter, date picker, slot grid, booking form |
| `/confirmation` | Confirmation | Confetti animation, booking summary, PDF download, WhatsApp share |
| `/bookings` | My Bookings | View all bookings from localStorage, cancel functionality |
| `/contact` | Contact Us | Contact form, Google Maps, turf info, WhatsApp button |
| `*` | 404 | Page not found with redirect to home |

---

## 🎨 Design System

### Color Palette

| Token | Hex | Usage |
|-------|-----|-------|
| Primary Green | `#00C853` | CTAs, accents, available slots |
| Dark Green | `#007B33` | Hover states |
| Yellow Accent | `#FFD600` | Highlights, most popular badge |
| Background | `#0A0F0D` | Page background |
| Surface | `#111916` | Cards, panels |
| Text | `#E8F5E9` | Primary text |
| Muted | `#6B7C72` | Secondary text, labels |
| Danger Red | `#FF3B30` | Booked slots, cancel actions |

### Typography

| Role | Font | Size | Weight |
|------|------|------|--------|
| Hero Heading | Bebas Neue | 72px | 400 |
| Section Heading | Bebas Neue | 42px | 400 |
| Body | DM Sans | 15px | 400 |
| Labels | DM Sans | 12px | 500 |

---

## ⚙️ Environment Variables

No environment variables are required for the base project. All data is stored in `localStorage`.

If you add a backend or payment gateway in the future, create a `.env` file:

```env
VITE_WHATSAPP_NUMBER=919876543210
VITE_GOOGLE_MAPS_API_KEY=your_key_here
VITE_TURF_NAME=TurfZone Arena
```

> ⚠️ Never commit `.env` files to Git. Add `.env` to your `.gitignore`.

---

## 🚢 Deployment

### Deploy to Vercel

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com) and import your repository
3. Set framework to **Vite**
4. Click **Deploy**

Make sure `vercel.json` exists at the root for React Router support:

```json
{
  "rewrites": [
    { "source": "/(.*)", "destination": "/index.html" }
  ]
}
```

### Deploy to Netlify

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com) and connect your repository
3. Set build command: `npm run build`
4. Set publish directory: `dist`
5. Add a `_redirects` file in `/public`:

```
/*  /index.html  200
```

---

## 📸 Screenshots

### Homepage
> Hero section with animated stats and CTA buttons

### Book a Slot
> Interactive time slot grid with range selection and conflict detection

### Booking Confirmation
> Confetti animation with summary card and PDF download

### My Bookings
> All confirmed bookings with cancel functionality

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. Fork the repository
2. Create a new branch

```bash
git checkout -b feature/your-feature-name
```

3. Make your changes and commit

```bash
git commit -m "feat: add your feature description"
```

4. Push to your branch

```bash
git push origin feature/your-feature-name
```

5. Open a Pull Request

### Commit Message Convention

| Prefix | Usage |
|--------|-------|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `style:` | UI/styling changes |
| `refactor:` | Code refactoring |
| `docs:` | Documentation updates |
| `chore:` | Build/config changes |

---

## 🎓 Internship Details

| Field | Details |
|-------|---------|
| **Company** | THENAM SOFTWARE SOLUTIONS |
| **Duration** | 1 Month Online Internship |
| **Mode** | Remote |
| **Domain** | Turf Website Development |
| **Role** | Web Developer Intern |

### Expected Deliverables
- ✅ Fully responsive turf booking website
- ✅ Mobile-friendly UI design
- ✅ Live deployed website link
- ✅ GitHub repository submission
- ✅ Booking and contact system integration
- ✅ Final project presentation

---

## 📄 License

This project is built as part of an internship program at **THENAM SOFTWARE SOLUTIONS**. All rights reserved.

---

## 👨‍💻 Author

**Web Developer Intern**
- Company: THENAM SOFTWARE SOLUTIONS
- Internship Domain: Turf Website Development
- GitHub: [@your-username](https://github.com/your-username)

---

<p align="center">
  Made with ❤️ for <strong>THENAM SOFTWARE SOLUTIONS</strong> Internship Program
</p>
