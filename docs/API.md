# Beacon Landing Page API Documentation

This document describes the backend API for the Beacon landing page, built with Node.js and Express. The API handles email submissions to the waitlist and provides administrative statistics.

## Base URL

All endpoints are relative to the base URL where the server is running (e.g., `http://localhost:3000`).

## Endpoints

### 1. Health Check
**GET `/health`**

Checks if the backend server is running.

**Response**
```json
{
  "status": "ok",
  "message": "Beacon landing backend is running"
}
```

### 2. Submit Email to Waitlist
**POST `/api/submit-email`**

Accepts a valid email address and saves it to the Supabase waitlist table (`app_9526_waitlist`). Performs validation and duplicate checking.

**Request Body**
```json
{
  "email": "user@example.com",
  "source": "landing" // Optional, defaults to "landing"
}
```

**cURL Example**
```bash
curl -X POST http://localhost:3000/api/submit-email \
  -H "Content-Type: application/json" \
  -d '{"email": "test@company.com"}'
```

**Success Response (201 Created)**
```json
{
  "success": true,
  "message": "Successfully added to waitlist!",
  "data": {
    "id": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
    "email": "test@company.com",
    "source": "landing",
    "created_at": "2023-10-05T12:34:56.789Z",
    "updated_at": "2023-10-05T12:34:56.789Z"
  }
}
```

**Error Responses**
- `400 Bad Request` - Invalid email format
  ```json
  { "success": false, "error": "Please provide a valid email address" }
  ```
- `409 Conflict` - Email already exists in waitlist
  ```json
  { "success": false, "error": "This email is already on the waitlist" }
  ```
- `500 Internal Server Error` - Database or server error
  ```json
  { "success": false, "error": "Failed to process submission. Please try again." }
  ```

### 3. Get Waitlist Statistics
**GET `/api/waitlist-stats`**

Returns all submissions from the waitlist, ordered by most recent. *Note: In a production environment, consider adding authentication to this endpoint.*

**cURL Example**
```bash
curl http://localhost:3000/api/waitlist-stats
```

**Success Response (200 OK)**
```json
{
  "success": true,
  "count": 42,
  "submissions": [
    {
      "id": "a1b2c3d4-e5f6-7890-g1h2-i3j4k5l6m7n8",
      "email": "latest@example.com",
      "source": "cta",
      "created_at": "2023-10-05T12:34:56.789Z",
      "updated_at": "2023-10-05T12:34:56.789Z"
    },
    // ... more submissions
  ]
}
```

**Error Response**
- `500 Internal Server Error`
  ```json
  { "success": false, "error": "Failed to fetch waitlist data" }
  ```

## Database Schema

The API interacts with a PostgreSQL table named `app_9526_waitlist`. The schema is defined in `db/schema.sql` and includes:

- **id**: UUID (Primary Key)
- **email**: TEXT (Unique, Not Null)
- **source**: TEXT (Defaults to 'landing')
- **created_at**: TIMESTAMPTZ (Defaults to current time)
- **updated_at**: TIMESTAMPTZ (Automatically updated on change)

**Indexes**: Created on `email`, `created_at`, and `source` for performance.
**RLS Policies**: Configured to allow public inserts and selects, while restricting updates/deletes to authenticated users.

## Integration with Frontend

The frontend (`app.js`) is currently configured to insert directly into Supabase using the client-side library. To use this backend API instead:

1.  Modify the `handleFormSubmission` function in `app.js` to make a `fetch` request to `/api/submit-email`.
2.  Ensure the frontend and backend are on the same origin or configure CORS appropriately in `server.js`.

Example fetch call:
```javascript
const response = await fetch('/api/submit-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, source })
});
const result = await response.json();
```

## Environment Variables

The server requires the following environment variables (set in a `.env` file or deployment platform):

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Your Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Your Supabase service role key (bypasses RLS) |
| `PORT` | Port for the Express server (default: 3000) |