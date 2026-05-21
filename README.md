# JobVault 🚀

A modern, responsive, full-stack job application tracking platform.

## 🛠 Tech Stack

- **Frontend**: Next.js 16 (App Router), Tailwind CSS, TypeScript, Framer Motion
- **Backend**: Node.js, Express.js, TypeScript
- **Database & Auth**: Supabase (Email & Password)
- **Notifications**: Nodemailer (Email)
- **Scheduling**: node-cron

---

## 🚀 Getting Started

### 1. Supabase Setup

1.  Create a new project on [Supabase](https://supabase.com/).
2.  Go to the **SQL Editor** and paste the contents of `supabase_schema.sql`. Run it to set up the tables and triggers.
3.  Go to **Authentication > Providers**:
    - **Email**: Enable it. Ensure "Confirm Email" is enabled if you want to verify users.

### 2. Environment Variables

#### Backend (`backend/.env`)
Create a `.env` file in the `backend` folder based on `.env.example`:
```env
PORT=5000
SUPABASE_URL=your_supabase_url
SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
```

#### Frontend (`frontend/.env.local`)
Create a `.env.local` file in the `frontend` folder based on `.env.local.example`:
```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
NEXT_PUBLIC_BACKEND_URL=http://localhost:5000
```

### 3. Installation & Running

From the root directory, run:

```bash
# Install all dependencies
npm run install:all

# Run both frontend and backend in development mode
npm run dev
```

---

## 📱 Features

- **Dashboard**: Track company, role, status, and notes with a modern horizontal layout.
- **Status Badges**: 17+ different statuses with colored tags.
- **Calendar**: Interactive view of interviews and assessments.
- **Reminders**: Automatic Email alerts 24h and 1h before events.
- **Dark Mode**: Beautiful UI for day and night.
- **Auth**: Secure Email/Password login with "Remember Me" and password visibility toggles.

---

## 📂 Project Structure

- `frontend/`: Next.js application (Port 3000)
- `backend/`: Express server & Cron jobs (Port 5000)
- `supabase_schema.sql`: Database definitions
