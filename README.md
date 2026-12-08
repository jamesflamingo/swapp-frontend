# SWAPP — Cádiz Community Exchange

> What you no longer need could be exactly what someone else needs.

SWAPP is a full-stack community platform that connects people in Cádiz to exchange things, share skills and help each other — **no money, just people**.

🔗 **Live demo:** https://swapp-frontend-ten.vercel.app
🛠 **Backend repo:** https://github.com/jamesflamingo/swapp-backend

## Features

- **Items** — give away or exchange things that deserve a second life
- **Services** — offer your skills or find someone who can help
- **Requests** — ask the community for help or offer yours
- **User accounts** — sign up, log in and public profiles with profile photos
- **Comments** on items, services and requests
- Image uploads
- JWT authentication for protected actions
- Responsive design

## Tech stack

**Frontend:** React · Vite · React Router · Context API · CSS · deployed on Vercel

**Backend:** Node.js · Express · MongoDB + Mongoose · JWT · bcrypt · Multer + Cloudinary · deployed on Render

## Project structure

```
src/
├── components/   # Reusable UI components (e.g. Comments)
├── context/      # Global state (auth)
├── pages/        # Route views: Home, Items, Services, Requests, Profile...
├── services/     # API client (api.js)
├── styles/       # Stylesheets
└── assets/       # Images and logo
```

## Getting started

```bash
git clone https://github.com/jamesflamingo/swapp-frontend.git
cd swapp-frontend
npm install
npm run dev
```

The app talks to the deployed backend. To use a local backend, change `API_URL` in `src/services/api.js`.

## Author

**James Austin Williams** — Web Developer

[LinkedIn](https://www.linkedin.com/in/james-austin-williams-6449a419a) · [GitHub](https://github.com/jamesflamingo)

Built as a project for the Ironhack Web Development Bootcamp (2026).
