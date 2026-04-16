# Beacon – AI-Powered Customer Feedback Tool

A modern, responsive marketing landing page for Beacon, a fictional AI-powered customer feedback tool. This single-page application features an email capture system that validates submissions and stores them in a Supabase database. The design is minimal, crisp, and uses a bold blue accent color with generous whitespace.

## Features

- **Hero Section**: Eye-catching headline, subheadline, and a primary email capture form.
- **Features Section**: Three-column grid highlighting key product benefits with icons.
- **Testimonials Section**: Social proof with three customer quotes.
- **Final CTA Section**: Secondary call-to-action with another email form.
- **Email Validation & Submission**: Real-time email format validation and submission to a Supabase waitlist table.
- **Success States**: Visual feedback upon successful form submission.
- **Fully Responsive**: Optimized for mobile, tablet, and desktop screens.
- **Backend API**: Node.js/Express server providing RESTful endpoints for email submission and waitlist statistics (optional integration).

## Tech Stack

- **Frontend**: Vanilla HTML, CSS, and JavaScript (ES Modules)
- **Backend**: Node.js, Express, CORS
- **Database**: Supabase (PostgreSQL)
- **Styling**: Custom CSS with Google Fonts (Barlow Semi Condensed, Inter Tight)
- **Development**: Nodemon (for backend development)
- **Testing**: Vitest, Supertest (test suite included)

## Project Structure

```
beacon-landing/
├── index.html          # Main HTML document
├── styles.css          # All styles for the landing page
├── app.js              # Frontend application logic (Supabase client, form handling)
├── realtime.js         # Module for Supabase realtime subscriptions
├── server.js           # Node.js/Express backend API server
├── package.json        # Backend dependencies and scripts
├── db/
│   └── schema.sql      # PostgreSQL schema for the waitlist table
├── tests/
│   ├── app.test.js     # Frontend unit tests
│   ├── api.test.js     # Backend API tests
│   └── README.md       # Test suite documentation
└── docs/
    └── API.md          # API documentation (this file)
```

## Setup Instructions

### Prerequisites

- Node.js 18 or higher
- A Supabase project ([create one for free](https://supabase.com))

### 1. Clone and Navigate

```bash
git clone <repository-url>
cd beacon-landing
```

### 2. Set Up Supabase Database

1.  Go to your Supabase project dashboard.
2.  Open the **SQL Editor**.
3.  Copy the entire contents of `db/schema.sql` and run it. This creates the `app_9526_waitlist` table with indexes, constraints, and Row Level Security (RLS) policies.

### 3. Configure Environment Variables

Create a `.env` file in the project root (or set these in your deployment environment):

```env
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=3000
```

**Note for Frontend-Only Use**: The frontend (`app.js`) is configured to use Supabase client-side. You must inject the `SUPABASE_URL` and `SUPABASE_ANON_KEY` into the `window` object *before* the app loads. This is typically done by a build process or by adding a script tag in `index.html`. The current `app.js` expects `window.__SUPABASE_URL__` and `window.__SUPABASE_ANON_KEY__`.

### 4. Install Backend Dependencies (Optional)

If you intend to run the Node.js backend API:

```bash
npm install
```

### 5. Run the Application

**Option A: Frontend Only (Static Hosting)**
Serve the `index.html`, `styles.css`, and `app.js` files using any static file server (e.g., Vercel, Netlify, GitHub Pages). Ensure Supabase credentials are injected.

**Option B: With Backend API**
1. Start the backend server:
   ```bash
   npm run dev
   ```
   The API will be available at `http://localhost:3000`.
2. Update the `app.js` file to submit emails to your backend endpoint (`/api/submit-email`) instead of directly to Supabase.
3. Serve the frontend files, ensuring they are on the same origin or configure CORS in `server.js`.

## Usage

1. Open `index.html` in a browser (or navigate to your hosted URL).
2. Click "Enter Site" on the demo auth gate.
3. Scroll to view the features and testimonials.
4. Enter a valid email address in either the hero or final CTA form.
5. Upon successful submission, a green success message will appear.
6. Submitted emails will appear in your Supabase `app_9526_waitlist` table.

## Testing

A comprehensive test suite is included. See `tests/README.md` for full details.

Run all tests:
```bash
npm test
```

## Deployment Notes

- **Frontend**: Can be deployed to any static hosting service. Remember to inject your Supabase credentials.
- **Backend**: Can be deployed to services like Railway, Render, or Heroku. Set the environment variables as described above.
- **Database**: Supabase handles the PostgreSQL database hosting.
- **CORS**: If frontend and backend are on different domains, update the `cors()` configuration in `server.js`.

## API Reference

This project includes a backend API. For detailed endpoint documentation, see [docs/API.md](docs/API.md).

---

**Built with Supabase & vanilla JavaScript.** This is a demo project.