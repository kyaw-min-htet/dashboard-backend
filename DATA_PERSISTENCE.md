# PostgreSQL Data Persistence Explanation

## ✅ Current Setup (Correct)
```yaml
volumes:
  pgdata:
    driver: local
    name: postgres_crm_data
```

## 📁 Where Data Actually Lives

**Docker Volume Location:**
- Linux/Mac: `/var/lib/docker/volumes/postgres_crm_data/_data`
- Windows: `\\?\wsl$\docker-desktop-data\data\docker\volumes\postgres_crm_data\_data`

## 🔍 Check if Data Persists

### 1. List Docker Volumes
```bash
docker volume ls
# Look for "postgres_crm_data"
```

### 2. Inspect Volume
```bash
docker volume inspect postgres_crm_data
# Shows mountpoint and details
```

### 3. Check Volume Contents
```bash
docker run --rm -v postgres_crm_data:/data alpine ls -la /data
# Should show PostgreSQL data files
```

## ⚠️ Common Issues & Solutions

### Issue 1: Volume Not Created
```bash
# Solution: Create volume explicitly
docker volume create postgres_crm_data
```

### Issue 2: Permissions Problem
```bash
# Solution: Fix permissions in docker-compose.yml
volumes:
  pgdata:
    driver: local
    name: postgres_crm_data
    # Add user mapping if needed
```

### Issue 3: Container Recreation
```bash
# ❌ Wrong: This removes volume
docker-compose down -v

# ✅ Correct: This keeps volume
docker-compose down
# or
docker-compose down --remove-orphans
```

## 🧪 Test Data Persistence

### 1. Add Test Data
```bash
# Start containers
docker-compose up -d

# Add data via API
curl -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Org","email":"test@example.com"}'
```

### 2. Stop and Restart
```bash
# Stop containers (keeps volume)
docker-compose down

# Restart containers
docker-compose up -d
```

### 3. Verify Data Exists
```bash
# Check if data still exists
curl http://localhost:5000/api/organizations
```

## 📊 Monitor Volume Usage
```bash
# Check disk usage
docker system df

# Check specific volume size
docker du -v postgres_crm_data
```

## 🔧 Backup & Restore
```bash
# Backup volume
docker run --rm -v postgres_crm_data:/data -v $(pwd):/backup alpine \
  tar czf /backup/postgres_backup.tar.gz -C /data .

# Restore volume
docker run --rm -v postgres_crm_data:/data -v $(pwd):/backup alpine \
  tar xzf /backup/postgres_backup.tar.gz -C /data
```

## ✅ Verification Commands

Your data SHOULD persist if:

1. ✅ Named volume exists: `docker volume ls | grep postgres_crm_data`
2. ✅ Volume has data: `docker run --rm -v postgres_crm_data:/data alpine ls /data`
3. ✅ Data survives restart: Test with stop/start cycle
4. ✅ Volume not deleted: Use `docker-compose down` (not `-v`)

If data is still not persisting, the issue might be:
- PostgreSQL initialization scripts clearing data
- Wrong volume mount point
- Container being recreated with `--force-recreate`