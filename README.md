# Testimonial Platform - SDE-1 Take-Home Assignment

A testimonial collection, moderation, and embedding platform built with Node.js, Express, SQLite, and React.

## Features Implemented

### P0 — Core Loop
- **Submission Form**: Public page for submitting testimonials (Name, Email, Company, Text, Star Rating, Photo upload/URL).
- **Backend & SQLite Storage**: Express REST API persisting submissions into a persistent SQLite database (`database.db`).
- **Moderation Dashboard**: Admin view to inspect submissions, approve, or reject them.
- **Public Wall Page**: Displays only approved testimonials with star ratings and author info.

### P1 — Widget & Enhancements
- **Embeddable Widget**: `<script src="http://localhost:5000/api/widget.js" data-color="#4f46e5"></script>` script tag widget for embedding on third-party sites.
- **Third-Party Demo Page**: `demo.html` standalone page demonstrating live embed functionality.
- **Widget Customization**: Accent color customizable via `data-color` attribute.
- **Junk & Duplicate Protection**: Length checks (< 10 chars), spam keyword detection, and duplicate email/text prevention.
- **Pagination & UI States**: Page navigation on Wall and Dashboard with loading, empty, and error feedback.

### P2 — AI Feature
- **AI Sentiment & Summarization**: Automated sentiment classification (Positive / Neutral / Negative) and testimonial summary generation on submission.

---

## Project Structure

```
saleshandy task/
├── backend/
│   ├── package.json
│   ├── server.js          # Express API, SQLite DB, Widget endpoint
│   ├── seed_test.js       # End-to-end verification script
│   └── uploads/           # Uploaded images directory
├── frontend/
│   ├── package.json
│   ├── index.html
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── App.jsx        # Tab navigation
│       ├── App.css        # Styling
│       └── components/
│           ├── SubmitForm.jsx
│           ├── AdminDashboard.jsx
│           └── PublicWall.jsx
├── demo.html              # Standalone third-party embed demo
├── AGENTS.md              # Committed agent setup file
├── JOURNAL.md             # Decision journal
└── README.md              # Setup and execution guide
```

---

## How to Run Locally

### 1. Start Backend Server
```bash
cd backend
npm install
npm start
```
The backend server starts on **http://localhost:5000**.

### 2. Start Frontend React App
In a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend app starts on **http://localhost:3000**.

### 3. View Third-Party Embed Demo
Open `demo.html` in your browser (or serve via any HTTP server) to test the embeddable script widget.

---

## Verification & Testing

To run the automated verification suite for API routes, junk protection, and approval flows:
```bash
cd backend
node seed_test.js
```

---

## What Is Skipped (Non-Goals per Assignment Brief)
- User Authentication / Password Login (Hardcoded access allowed).
- Billing / Payment integration.
- Multi-business / Team support.
