# Beacon Landing Page Tests

This test suite verifies the functionality of the Beacon landing page application, including frontend interactions, backend API, and database operations.

## Test Structure

- **app.test.js** - Frontend unit tests for UI components, form validation, and Supabase client interactions
- **api.test.js** - Backend API tests for email submission endpoints and database schema

## Prerequisites

- Node.js 18 or higher
- npm or yarn package manager

## Installation

```bash
npm install --save-dev vitest jsdom @vitest/ui supertest
```

## Running Tests

### All Tests
```bash
npm test
```

### Frontend Tests Only
```bash
npx vitest run tests/app.test.js
```

### Backend API Tests Only
```bash
npx vitest run tests/api.test.js
```

### Watch Mode (Development)
```bash
npx vitest
```

## Test Coverage

### Frontend Tests (app.test.js)
1. **Email Validation** - Tests for valid/invalid email formats
2. **Form Submission** - Tests Supabase insert operations and error handling
3. **Realtime Module** - Tests subscription setup and teardown
4. **Responsive Design** - Verifies CSS breakpoints exist
5. **UI State Management** - Tests loading and success states

### Backend Tests (api.test.js)
1. **Email Submission API** - Tests POST /api/submit-email endpoint
   - Valid email acceptance
   - Invalid email rejection
   - Duplicate email handling
   - Database error handling
2. **Waitlist Statistics API** - Tests GET /api/waitlist-stats endpoint
3. **Database Schema** - Verifies table constraints, indexes, and RLS policies

## Mocking Strategy

- **Supabase Client**: Mocked using Vitest's vi.fn() to avoid actual database calls
- **DOM Elements**: Mocked with simple objects for unit testing
- **Express App**: Created fresh for each API test with mocked dependencies

## Notes

- Tests assume Supabase credentials are injected via environment variables or window globals
- Real database connections are not used; all database operations are mocked
- The test suite focuses on business logic, not visual rendering

## Continuous Integration

These tests can be integrated into CI/CD pipelines. Ensure environment variables are set:

```bash
export SUPABASE_URL=https://your-project.supabase.co
export SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
export SUPABASE_ANON_KEY=your-anon-key
```