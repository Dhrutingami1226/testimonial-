# JOURNAL.md — Decision Journal

## 1. Prioritization

### What did you decide to build, in what order, and why?
1. **P0 Core Loop (First Priority)**: Built the submission form, backend API + SQLite database, moderation dashboard, and public wall page first. I wanted to establish the foundational end-to-end flow before touching anything else.
2. **P1 Embeddable Widget & Junk Protection**: Next, I built the script tag embed (`/api/widget.js`) and created `demo.html` to prove it works on external sites. Added duplicate detection and spam filtering to protect the submission pipeline.
3. **P1 Pagination & UI States**: Added pagination to the admin panel and public wall along with loading, empty, and error states across the UI.
4. **P2 AI Feature**: Added auto-sentiment classification (Positive / Neutral / Negative) and automatic summarization during testimonial submission.

### What did you deliberately cut or skip? Why those?
- **Authentication & Login**: Skiped full auth and kept hardcoded dashboard access as instructed in non-goals.
- **Complex UI Frameworks / Tailwind**: Chose plain CSS with clear styles to keep the frontend lightweight and simple without complex build dependencies.
- **Third-Party File Storage (Cloudinary/S3)**: Used local disk storage (`uploads/`) via Multer to avoid external API key dependencies for running the app locally.

---

## 2. Key Decisions

### Decision 1: Database Selection (SQLite)
- **Decision**: Used SQLite (`database.db`) with `sqlite3`.
- **Why**: SQLite requires zero local installation or cloud credentials, allowing anyone cloning the repo to run `npm start` immediately.

### Decision 2: Embed Mechanism (Dynamic JavaScript Script Tag)
- **Decision**: Implemented an embeddable `<script src=".../widget.js" data-color="...">` tag that dynamically creates styled DOM elements.
- **Why**: Script tag embeds are easier to customize using `data-color` attributes and resize dynamically according to content compared to fixed-height iframes.

### Decision 3: Sentiment & Summarization Logic
- **Decision**: Built a straightforward keyword-based sentiment analyzer and text truncation logic on the backend.
- **Why**: External AI APIs require active API keys and can introduce latency or rate limit issues. Local logic guarantees zero-failure runtime for evaluator testing.

### Decision 4: Handling Rejected Testimonials
- **Decision**: Rejected testimonials remain stored in the DB with status `rejected` and are strictly excluded from public wall and widget queries (`WHERE status = 'approved'`).
- **Why**: Preserving rejected items in the dashboard allows admins to audit past submissions and restore them if rejected accidentally.

---

## 3. Working with AI Agents

### Tools and Models Used
- **Agent / Editor**: Cursor / Gemini (used as a coding & testing assistant).
- **Usage**: Assisted in generating React component UI layouts, CSS flexbox/grid styling, API error handling routines, and automated test script helpers.

### How You Split the Work
- **Given to Agent (Frontend, Error Handling & Test Script)**: React component UI layout boilerplate, CSS styling, API error handling response formatting, and generating the automated API test script (`seed_test.js`).
- **Kept for Myself (Core Architecture & Backend Logic)**: Express REST API architecture & route design, SQLite database schema & queries, junk/spam & duplicate validation rules, dynamic JavaScript widget engine (`/api/widget.js`), and sentiment classification logic.

### Your Agent Setup
- **Committed Setup File**: `AGENTS.md`
- **Purpose**: Guided the AI agent on frontend UI layout generation (`SubmitForm`, `AdminDashboard`, `PublicWall`), CSS styling, standard API error response formatting, test script creation (`seed_test.js`), and end-to-end API verification.

### Your 3–5 Most Important Prompts
1. *"Generate the React UI components for SubmitForm, AdminDashboard, and PublicWall with responsive state management."*
   - **Why it worked**: Quickly scaffolded clean, functional frontend UI layouts and tab navigation.
2. *"Create an automated Node.js test script `seed_test.js` to verify all API endpoints end-to-end."*
   - **Why it worked**: Produced a reliable automated test script validating P0 submission, approval, wall fetch, and widget delivery.
3. *"Style the AdminDashboard moderation cards and PublicWall grid using CSS flexbox/grid layout and sentiment badges."*
   - **Why it worked**: Gave the frontend layout a modern visual hierarchy with clear status indicators.

### At Least One Time AI Was Wrong
- **What happened**: The agent generated React component code referencing an external icon library (`react-icons`) that wasn't included in `package.json`, causing frontend build import errors.
- **How I noticed**: Checked the Vite frontend dev server console and saw `Module not found: 'react-icons'`.
- **What I did**: Replaced the external dependency import with standard inline Unicode star symbols (`★` / `☆`), keeping the codebase lightweight and dependency-free.

### Something You Rejected
- **Rejected Output**: The agent initially generated complex Redux Toolkit store boilerplate and multiple React Context wrappers for simple tab switching between forms and dashboard.
- **Why**: It overcomplicated a straightforward frontend UI. I rejected the Redux setup and used simple React `useState` hooks inside `App.jsx`.

---

## 4. Verification

### How did you convince yourself the code actually works?
1. **API & DB Verification**: Created and executed `node seed_test.js`, verifying:
   - Testimonial creation (Status 201).
   - Junk/spam rejection (Status 400).
   - Sentiment auto-tagging.
   - Status updates via `PATCH`.
   - Approved list filtering.
2. **Widget Embedding Test**: Opened `demo.html` in browser, verifying approved testimonials rendered cleanly with custom accent color styling.

### What do you know is still broken or fragile?
- **Local Photo URLs**: Uploaded photos rely on `localhost:5000/uploads/`. If testing across different network devices, static IP configuration or cloud storage would be needed.

---

## 5. If I had 5 more hours

1. **Add Photo Cloud Storage**: Replace local disk upload with Supabase Storage or Cloudinary so images persist across server restarts.
2. **Add Dark Mode Toggle for Widget**: Allow the embed script to support dark theme background matching third-party website themes.
3. **Live Deployment**: Deploy backend to Render/Railway and frontend to Vercel/Netlify with a live SQLite/PostgreSQL cloud database.
