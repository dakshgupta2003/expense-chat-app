#!/bin/bash

# Start Backend Server
cd "$(dirname "$0")"

echo "Starting Paytm Transaction Analytics Chatbot Backend..."
echo "=================================================="

# Activate virtual environment
if [ -d "venv_hackathon" ]; then
    source venv_hackathon/bin/activate
    echo "✓ Virtual environment activated"
else
    echo "✗ Virtual environment not found. Creating one..."
    python3 -m venv venv_hackathon
    source venv_hackathon/bin/activate
    echo "✓ Virtual environment created and activated"
fi

# Check if dependencies are installed
if ! python -c "import fastapi" 2>/dev/null; then
    echo "Installing dependencies..."
    pip install -r requirements.txt
fi

# Load .env file if it exists
if [ -f .env ]; then
    echo "✓ Loading credentials from .env file"
    export $(cat .env | grep -v '^#' | xargs)
else
    echo "⚠️  No .env file found. Using default/empty values."
    echo "   Create a .env file with your Azure OpenAI credentials."
fi

# Set default environment variables if not set
export AZURE_OPENAI_ENDPOINT=${AZURE_OPENAI_ENDPOINT:-"https://<your-endpoint>.openai.azure.com/"}
export AZURE_OPENAI_KEY=${AZURE_OPENAI_KEY:-${AZURE_OPENAI_API_KEY:-"<your-api-key>"}}
export AZURE_OPENAI_API_VERSION=${AZURE_OPENAI_API_VERSION:-"2024-08-01-preview"}
export AZURE_DEPLOYMENT_NAME=${AZURE_DEPLOYMENT_NAME:-${AZURE_MODEL_NAME:-${AZURE_OPENAI_MODEL:-"gpt-4o"}}}

# Start server (run from expense-chat-app directory)
echo "Starting FastAPI server on http://localhost:8000"
echo "API docs available at http://localhost:8000/docs"
echo ""
uvicorn backend.app:app --reload --port 8000

