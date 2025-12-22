.#!/bin/bash

echo "🔍 Testing PostgreSQL Data Persistence"
echo "=================================="

# Clean up any existing containers and volumes
echo "🧹 Cleaning up existing setup..."
docker-compose down -v
docker volume rm postgres_crm_data 2>/dev/null || true

# Start fresh containers
echo "🚀 Starting fresh containers..."
docker-compose up -d

# Wait for containers to be ready
echo "⏳ Waiting for containers to be ready..."
sleep 15

# Test 1: Add sample data
echo "📝 Adding sample data..."
curl -s -X POST http://localhost:5000/api/organizations \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Organization","email":"test@example.com","phone":"123-456-7890"}' \
  -o /dev/null -w "%{http_code}"

curl -s -X POST http://localhost:5000/api/admin-users/register \
  -H "Content-Type: application/json" \
  -d '{"firstName":"John","lastName":"Doe","email":"john@example.com","password":"password123"}' \
  -o /dev/null -w "%{http_code}"

echo ""
echo "✅ Sample data added"

# Test 2: Verify data exists
echo "🔍 Verifying data exists..."
ORG_COUNT=$(curl -s http://localhost:5000/api/organizations | jq '. | length' 2>/dev/null || echo "0")
USER_COUNT=$(curl -s http://localhost:5000/api/admin-users | jq '. | length' 2>/dev/null || echo "0")

echo "Organizations: $ORG_COUNT"
echo "Admin Users: $USER_COUNT"

# Test 3: Stop containers (keep volume)
echo "🛑 Stopping containers (keeping volume)..."
docker-compose down

# Test 4: Restart containers
echo "🔄 Restarting containers..."
docker-compose up -d

# Wait for containers to be ready
echo "⏳ Waiting for containers to be ready..."
sleep 15

# Test 5: Verify data persisted
echo "🔍 Checking if data persisted..."
ORG_COUNT_AFTER=$(curl -s http://localhost:5000/api/organizations | jq '. | length' 2>/dev/null || echo "0")
USER_COUNT_AFTER=$(curl -s http://localhost:5000/api/admin-users | jq '. | length' 2>/dev/null || echo "0")

echo "Organizations after restart: $ORG_COUNT_AFTER"
echo "Admin Users after restart: $USER_COUNT_AFTER"

# Test 6: Check volume status
echo ""
echo "📊 Volume Status:"
docker volume ls | grep postgres_crm_data || echo "❌ Volume not found"

echo ""
echo "📁 Volume Details:"
docker volume inspect postgres_crm_data 2>/dev/null | jq '.[0].Mountpoint' || echo "❌ Volume details not available"

# Test Results
echo ""
echo "📋 Test Results:"
echo "=================="

if [ "$ORG_COUNT" = "$ORG_COUNT_AFTER" ] && [ "$USER_COUNT" = "$USER_COUNT_AFTER" ] && [ "$ORG_COUNT" -gt 0 ]; then
    echo "✅ SUCCESS: Data persistence is working correctly!"
    echo "   - Organizations: $ORG_COUNT → $ORG_COUNT_AFTER"
    echo "   - Admin Users: $USER_COUNT → $USER_COUNT_AFTER"
else
    echo "❌ FAILURE: Data persistence is not working"
    echo "   - Organizations: $ORG_COUNT → $ORG_COUNT_AFTER"
    echo "   - Admin Users: $USER_COUNT → $USER_COUNT_AFTER"
fi

echo ""
echo "🔧 Manual Commands:"
echo "=================="
echo "Check volume: docker volume ls | grep postgres_crm_data"
echo "Inspect volume: docker volume inspect postgres_crm_data"
echo "Check volume contents: docker run --rm -v postgres_crm_data:/data alpine ls -la /data"
echo "Stop containers: docker-compose down"
echo "Stop with volume removal: docker-compose down -v"