# Expense Tracker

A high-end Expense Tracking System built with React, Netlify, and Supabase.

## Tech Stack
- **Frontend**: React (Vite) + Tailwind CSS + Shadcn/UI
- **Auth**: Netlify Identity
- **Database**: Supabase
- **Storage**: Netlify Blobs

## Getting Started

### Prerequisites
- Node.js installed
- A Supabase project (for database)
- A Netlify site (for Identity and Functions)

### Local Configuration

1. **Environment Variables**:
   Create a `.env` file in the root directory.
   - **For Full Functionality**: Populate with Supabase credentials.
   - **For Demo Mode**: You can leave the values as placeholders. The app will automatically fall back to **Mock Data** if it cannot connect to the backend.

   ```env
   VITE_SUPABASE_URL=placeholder
   VITE_SUPABASE_ANON_KEY=placeholder
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

### Running Locally

To start the development server:

```bash
npm run dev
```

The application will run at `http://localhost:5173`.

> **Note on Local Testing**: 
> - **Authentication**: Netlify Identity Widget checks for a Netlify site URL. Locally, it might not fully authenticate without linking via Netlify CLI (`netlify dev`).
> - **Functions**: Calls to `/.netlify/functions/*` will fail unless you run with `netlify dev` or mock these endpoints.
> - **Build**: Use `npm run dev` for development. `npm run build` may encounter configuration nuances in some local environments.

## Deployment

Push to GitHub and connect the repository to Netlify. Ensure generic environment variables are set in the Netlify Dashboard.
