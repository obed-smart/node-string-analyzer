#!/bin/bash

BASE_URL="http://localhost:3000"

echo "Testing POST /strings..."
curl -X POST $BASE_URL/strings \
  -H "Content-Type: application/json" \
  -d '{"value": "test123"}'

echo -e "\n\nTesting GET /strings/test123..."
curl $BASE_URL/strings/test123

echo -e "\n\nTesting GET /strings..."
curl $BASE_URL/strings

echo -e "\n\nTesting DELETE /strings/test123..."
curl -X DELETE $BASE_URL/strings/test123