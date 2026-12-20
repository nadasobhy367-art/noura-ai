# NOURA AI — Medical Intelligence System

Role-based web platform for AI-assisted cancer screening: a React front end, an Express API, and a Python service running four detection models.

**Live demo:** https://nadasobhy367-art.github.io/noura-ai/
The hosted build is the interface. Sign-in, the API and the models run locally (see below).

## What it does

- Four roles — admin, doctor, nurse and patient — each with its own dashboard and protected routes
- Scan upload for images and DICOM files, a results screen, and a PDF report export
- Four detection models: brain, breast, lung and skin
- Appointments, messaging, team management, audit logs and analytics charts
- Full Arabic and English interface with light and dark themes
- Front-end security: route guards, a 5-minute inactivity timeout, encrypted local storage and input sanitization

## Tech stack

- React 18, React Router 6, Tailwind CSS, Recharts, jsPDF, crypto-js, lucide-react
- Express API in `server/`, Python detection service in `python-detection/` (Gradio, PyTorch, Ultralytics YOLO)
- Built with Create React App, deployed to GitHub Pages

## How to run it

```bash
npm install
cp .env.example .env
npm run start:api   # API on http://127.0.0.1:8000
npm start           # front end on http://localhost:3000
```

The detection service in `python-detection/` has its own requirements (`torch`, `ultralytics`).

## What I built

The React and Tailwind front end: role-based routing and the four dashboards, the Arabic/English UI and theme system, the upload and results screens, and the client-side security layer (session timeout, route guards, sanitized inputs, encrypted storage). I also contributed to the Express API.
