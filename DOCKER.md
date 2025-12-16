# Docker Setup for Dashboard Backend

## Build and Run with Docker

### Prerequisites
- Docker installed on your system
- Docker Compose (optional, for easier management)

### Option 1: Using Docker Compose (Recommended)

1. **Build and start the container:**
   ```bash
   docker-compose up --build
   ```

2. **Run in detached mode:**
   ```bash
   docker-compose up --build -d
   ```

3. **Stop the container:**
   ```bash
   docker-compose down
   ```

4. **View logs:**
   ```bash
   docker-compose logs -f
   ```

### Option 2: Using Docker directly

1. **Build the image:**
   ```bash
   docker build -t dashboard-backend .
   ```

2. **Run the container:**
   ```bash
   docker run -p 5000:5000 -e JWT_SECRET=your-jwt-secret dashboard-backend
   ```

3. **Run in detached mode:**
   ```bash
   docker run -d -p 5000:5000 -e JWT_SECRET=your-jwt-secret --name dashboard-api dashboard-backend
   ```

### Environment Variables

- `NODE_ENV`: Set to 'production' for production mode
- `JWT_SECRET`: Secret key for JWT token generation (required)

### Health Check

The container includes a health check that verifies the API is responding on port 5000.

### API Endpoints

Once running, the API will be available at:
- Organizations: `http://localhost:5000/api/organizations`
- Contacts: `http://localhost:5000/api/contacts`
- Admin Users: `http://localhost:5000/api/admin-users`

### Development

For development with hot reload, you can mount the source code:

```bash
docker-compose -f docker-compose.dev.yml up --build
```

(You would need to create a separate development compose file for this)