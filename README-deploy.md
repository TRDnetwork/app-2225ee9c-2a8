# Beacon Landing Page - Deployment Guide

This guide covers multiple deployment options for the Beacon landing page application.

## Prerequisites

- **Node.js 18+** (for local development)
- **Docker & Docker Compose** (for containerized deployment)
- **Supabase Account** with a project created
- **Git** (for version control)

## Environment Variables

Create a `.env` file in the project root with the following variables:

```bash
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
PORT=3000
```

**Important**: Never commit the `.env` file to version control. The `.env.example` file is provided as a template.

## Database Setup

1. Log into your Supabase dashboard
2. Go to **SQL Editor**
3. Copy and run the entire contents of `db/schema.sql`
4. Verify the `app_9526_waitlist` table was created with proper RLS policies

## Option 1: Deploy with Docker

### Build the Docker Image

```bash
docker build -t beacon-landing .
```

### Run the Container

```bash
docker run -d \
  --name beacon-app \
  -p 3000:3000 \
  --env-file .env \
  beacon-landing
```

### Verify Deployment

```bash
curl http://localhost:3000/health
```

## Option 2: Deploy with Docker Compose

### Start All Services

```bash
docker-compose up -d
```

### View Logs

```bash
docker-compose logs -f
```

### Stop Services

```bash
docker-compose down
```

## Option 3: Deploy to Railway

### Prerequisites
- Railway account
- Railway CLI installed (`npm i -g @railway/cli`)

### Steps
1. Create a new Railway project
2. Link your project:
   ```bash
   railway link
   ```
3. Set environment variables:
   ```bash
   railway variables set SUPABASE_URL=your-url
   railway variables set SUPABASE_SERVICE_ROLE_KEY=your-key
   railway variables set PORT=3000
   ```
4. Deploy:
   ```bash
   railway up
   ```

### Railway Configuration
Create a `railway.json` file (optional):
```json
{
  "build": {
    "builder": "NIXPACKS",
    "buildCommand": "npm ci --only=production"
  },
  "deploy": {
    "startCommand": "node server.js",
    "healthcheckPath": "/health",
    "restartPolicyType": "ON_FAILURE"
  }
}
```

## Option 4: Deploy to Render

### Prerequisites
- Render account

### Steps
1. Create a new Web Service on Render
2. Connect your Git repository
3. Set build command: `npm ci --only=production`
4. Set start command: `node server.js`
5. Add environment variables in the Render dashboard
6. Deploy

## Option 5: Traditional Node.js Deployment

### Install Dependencies

```bash
npm ci --only=production
```

### Run the Application

```bash
npm start
```

### Using PM2 for Production

```bash
npm install -g pm2
pm2 start server.js --name "beacon-landing"
pm2 save
pm2 startup
```

## Environment Variables

| Variable | Required | Description | Default |
|----------|----------|-------------|---------|
| `SUPABASE_URL` | Yes | Your Supabase project URL | - |
| `SUPABASE_SERVICE_ROLE_KEY` | Yes | Service role key for backend operations | - |
| `SUPABASE_ANON_KEY` | No | Anonymous key for frontend (if using client-side) | - |
| `PORT` | No | Port for the Express server | 3000 |
| `NODE_ENV` | No | Environment mode | production |

## Database Migrations

The database schema is defined in `db/schema.sql`. To apply migrations:

1. Access your Supabase SQL Editor
2. Run the schema SQL file
3. Verify the table was created:
   ```sql
   SELECT * FROM app_9526_waitlist LIMIT 5;
   ```

## Health Checks

The application includes a health check endpoint:
- URL: `GET /health`
- Expected response: `{"status":"ok","message":"Beacon landing backend is running"}`

## Monitoring

### Docker Health Check
The Docker container includes a health check that runs every 30 seconds.

### Logs
- Docker: `docker logs beacon-app`
- Docker Compose: `docker-compose logs`
- Railway: `railway logs`
- Render: Dashboard logs section

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   - Verify Supabase credentials
   - Check network connectivity
   - Ensure RLS policies allow inserts

2. **Port Already in Use**
   ```bash
   lsof -i :3000
   kill -9 <PID>
   ```

3. **CORS Errors**
   - Ensure frontend and backend are on same origin
   - Or configure CORS in `server.js` for your domain

4. **Static Files Not Serving**
   - Verify file permissions
   - Check nginx configuration (if using)

### Testing
Run the test suite before deployment:
```bash
npm test
```

## Security Notes

1. Never expose `SUPABASE_SERVICE_ROLE_KEY` in client-side code
2. Use environment variables for all secrets
3. Enable HTTPS in production
4. Regularly update dependencies
5. Monitor Supabase usage and set rate limits if needed

## Scaling

- **Horizontal Scaling**: Use multiple containers behind a load balancer
- **Database**: Supabase handles PostgreSQL scaling
- **Caching**: Consider adding Redis for session caching if needed

## Support

For issues, check:
1. Application logs
2. Supabase dashboard logs
3. Docker/container logs
4. Test suite results

---

**Next Steps**: After deployment, test the email submission form and verify entries appear in your Supabase database.