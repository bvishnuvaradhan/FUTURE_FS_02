# LeadFlow CRM 🌊

LeadFlow CRM is a professional, high-performance, full-stack Customer Relationship Management (CRM) application. It is designed for agencies, freelancers, startups, and small businesses to efficiently capture incoming leads, organize contacts, track follow-up activities, and monitor sales conversions.

The interface is built around a modern dark-mode aesthetic featuring clean layouts, smooth micro-animations, glassmorphic panels, and interactive charting.

---

## 🚀 Key Features

- **Secure Session Authentication**: Secure admin login backed by JSON Web Tokens (JWT) and `bcrypt` password hashing.
- **Dynamic KPI Dashboard**: Instant visual indicators for Total, New, Contacted, Converted, and Lost leads.
- **Upcoming Follow-ups Alert**: A chronological calendar checklist of upcoming actions that require outreach.
- **Lead Pipeline Manager**: Filter by status and priority, search by metadata, and create new leads with custom modals.
- **Unified Activity Timeline**: System-generated tracking (creation dates, status updates, priority shifts) combined with user-editable follow-up notes.
- **Deep Analytics Module**: Dedicated analytics charts detailing conversion rates, source effectiveness, and priority splits.
- **Slide-in Toast System**: Animated context notifications for CRUD updates.
- **Security-First Seeding**: Safe script that seeds database in development mode while enforcing environment-based variables in production.

---

## 📁 Project Structure

```text
Mini CRM/
├── backend/
│   ├── src/
│   │   ├── config/          # MongoDB connection handler
│   │   ├── middleware/      # JWT route protection middleware
│   │   ├── models/          # Mongoose Schemas (User, Lead, Activity)
│   │   ├── routes/          # REST API Controllers (Auth, Leads, Activities, Analytics)
│   │   ├── scripts/         # Dev DB Seeding Script
│   │   └── server.js        # Express application entry point
│   ├── .env                 # Environment config file
│   └── package.json
└── frontend/
    ├── src/
    │   ├── context/         # AuthContext and ToastContext
    │   ├── pages/           # Login, Dashboard, Leads, LeadDetails, Analytics pages
    │   ├── utils/           # Central Axios configuration and interceptors
    │   ├── App.jsx          # App layout, sidebar, and routing guards
    │   ├── main.jsx         # App mounting entry point
    │   └── index.css        # Global CSS, dark theme styling and animations
    ├── tailwind.config.js   # Tailwind custom design variables
    ├── postcss.config.js
    ├── vite.config.js       # Vite configuration with backend proxy
    ├── index.html
    └── package.json
```

---

## 🛠️ Installation & Setup

### Prerequisites
- [Node.js](https://nodejs.org/) (v18.0+ recommended)
- [MongoDB](https://www.mongodb.com/) (running locally or via MongoDB Atlas)

---

### Step 1: Clone and Configure Backend

1. Navigate to the `backend/` directory:
   ```bash
   cd backend
   ```
2. Install all dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the root of the `backend/` directory (see [Environment Variables](#environment-variables) below).
4. Seed the database (creates mock records and the initial admin user):
   ```bash
   npm run seed
   ```
5. Launch the backend development server:
   ```bash
   npm run dev
   ```
   The backend server starts on `http://localhost:5000`.

---

### Step 2: Configure and Start Frontend

1. Open a new terminal and navigate to the `frontend/` directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the development server:
   ```bash
   npm run dev
   ```
   Vite starts the frontend application on `http://localhost:3000`.

---

## 🔑 Environment Variables

### Backend Configuration (`backend/.env`)
Create a file named `.env` in the `backend` folder:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/leadflow
JWT_SECRET=your_jwt_signing_secret_here
NODE_ENV=development

# Production Initial Admin configuration (for auto-initialization)
ADMIN_EMAIL=admin@leadflow.com
ADMIN_PASSWORD=admin123
```

---

## 🔌 API Endpoints Reference

All endpoints (except login) require an HTTP Authorization header in the format: `Authorization: Bearer <JWT_Token>`.

### Authentication
- `POST /api/auth/login` - Authenticate credentials and return JWT token.
- `GET /api/auth/me` - Fetch profile of the logged-in administrator.

### Leads Manager
- `GET /api/leads` - Retrieve all leads (Supports query filters `q`, `status`, `priority`, and sorting `sortBy`).
- `GET /api/leads/:id` - Retrieve specific lead details.
- `POST /api/leads` - Create a new lead (Triggers system creation activity).
- `PUT /api/leads/:id` - Update lead metadata (Triggers status/priority activity updates).
- `DELETE /api/leads/:id` - Permanent lead deletion (Cleans up associated activity logs).

### Activities & Notes Timeline
- `GET /api/activities/lead/:leadId` - Retrieve all timeline entries for a lead.
- `POST /api/activities` - Post a custom follow-up note (type `note`).
- `PUT /api/activities/:id` - Modify an existing user note content.
- `DELETE /api/activities/:id` - Delete a note from the timeline.

### Analytics Reporting
- `GET /api/analytics/dashboard` - Return KPI counters, growth data, status splits, and upcoming follow-ups.
- `GET /api/analytics/detailed` - Return conversion rates, source performance metrics, and priority volume indicators.

---

## 🔐 Production Deployment Guidelines

To deploy LeadFlow CRM to a staging or production hosting provider:

1. **Deploying the Backend**:
   - Host on platforms like Render, Heroku, or AWS.
   - Configure environment variables: Set `NODE_ENV=production` and specify a strong `JWT_SECRET`.
   - **Production Admin Setup**: In production, the seed script is disabled. When the database launches for the first time in production, the server reads `ADMIN_EMAIL` and `ADMIN_PASSWORD` env variables and automatically inserts the primary administrator account (hashed) into the database if the collection is empty.
   
2. **Deploying the Frontend**:
   - Build static assets with `npm run build` in the `frontend` directory.
   - Deploy the output `dist/` folder to Netlify, Vercel, or AWS S3.
   - Update Axios base URLs if frontend and backend are hosted on separate domains.
