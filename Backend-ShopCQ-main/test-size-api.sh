#!/bin/bash

# Test script for Size API using curl
# Make sure your NestJS server is running on http://localhost:3000

BASE_URL="http://localhost:3000"
ADMIN_TOKEN="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOjEsImVtYWlsIjoiYWRtaW5AZXhhbXBsZS5jb20iLCJyb2xlIjoiQURNSU4iLCJpYXQiOjE3NTE2MDQzMzAsImV4cCI6MTc1MjIwOTEzMH0.zOxgVI09HL6pXeaE5-qjN_0w-Ooy5sPvQDm5-Uk0YH0"

echo "🧪 Testing Size API with curl"
echo "============================="

# Test 1: Create a size
echo -e "\n📝 Testing Size Creation..."
CREATE_RESPONSE=$(curl -s -X POST \
  "$BASE_URL/backend-data/sizes" \
  -H "accept: application/json" \
  -H "Authorization: Bearer $ADMIN_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "M",
    "description": "Medium size",
    "category": "clothing",
    "isActive": true
  }')

echo "Create Response: $CREATE_RESPONSE"

# Extract the ID from the response
SIZE_ID=$(echo $CREATE_RESPONSE | grep -o '"id":[0-9]*' | cut -d':' -f2)

if [ ! -z "$SIZE_ID" ]; then
    echo "✅ Size created with ID: $SIZE_ID"
    
    # Test 2: Get all sizes
    echo -e "\n📋 Testing Get All Sizes..."
    GET_ALL_RESPONSE=$(curl -s -X GET \
      "$BASE_URL/backend-data/sizes" \
      -H "accept: application/json")
    
    echo "Get All Response: $GET_ALL_RESPONSE"
    
    # Test 3: Get size by ID
    echo -e "\n🔍 Testing Get Size by ID..."
    GET_BY_ID_RESPONSE=$(curl -s -X GET \
      "$BASE_URL/backend-data/sizes/$SIZE_ID" \
      -H "accept: application/json")
    
    echo "Get by ID Response: $GET_BY_ID_RESPONSE"
    
    # Test 4: Update size
    echo -e "\n✏️ Testing Size Update..."
    UPDATE_RESPONSE=$(curl -s -X PATCH \
      "$BASE_URL/backend-data/sizes/$SIZE_ID" \
      -H "accept: application/json" \
      -H "Authorization: Bearer $ADMIN_TOKEN" \
      -H "Content-Type: application/json" \
      -d '{
        "description": "Updated Medium size description"
      }')
    
    echo "Update Response: $UPDATE_RESPONSE"
    
    # Test 5: Delete size (soft delete)
    echo -e "\n🗑️ Testing Size Deletion..."
    DELETE_RESPONSE=$(curl -s -X DELETE \
      "$BASE_URL/backend-data/sizes/$SIZE_ID" \
      -H "accept: application/json" \
      -H "Authorization: Bearer $ADMIN_TOKEN")
    
    echo "Delete Response: $DELETE_RESPONSE"
    
    echo -e "\n🎉 All size API tests completed!"
else
    echo "❌ Failed to create size or extract ID"
    echo "Response: $CREATE_RESPONSE"
fi

# Test 6: Test without authentication (should fail)
echo -e "\n🔒 Testing without authentication (should fail)..."
UNAUTH_RESPONSE=$(curl -s -X POST \
  "$BASE_URL/backend-data/sizes" \
  -H "accept: application/json" \
  -H "Content-Type: application/json" \
  -d '{
    "name": "XL",
    "description": "Extra Large size",
    "category": "clothing",
    "isActive": true
  }')

echo "Unauthorized Response: $UNAUTH_RESPONSE" 