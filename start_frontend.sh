#!/bin/bash

# Start Frontend Development Server
cd "$(dirname "$0")"

echo "Starting SpendChat Frontend..."
echo "=============================="

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo "Installing dependencies..."
    npm install
fi

# Start Vite dev server
echo "Starting Vite dev server..."
echo "Frontend will be available at http://localhost:5173"
echo ""
npm run dev

