# Paytm Transaction Analytics Chatbot

This is a full-stack application with React frontend and FastAPI backend, all in one repository.

## Project Structure

```
expense-chat-app/
├── backend/              # FastAPI backend
│   ├── api/             # API routes
│   ├── models/          # Data models
│   ├── services/        # Business logic
│   └── utils/           # Utility functions
├── src/                 # React frontend
├── requirements.txt     # Python dependencies
├── package.json         # Node dependencies
├── start_backend.sh     # Backend startup script
└── start_frontend.sh    # Frontend startup script
```

## Quick Start

### 1. Start Backend

```bash
./start_backend.sh
```

The backend will run on `http://localhost:8081`
- API docs: `http://localhost:8081/docs`

### 2. Start Frontend

In a new terminal:

```bash
./start_frontend.sh
```

The frontend will run on `http://localhost:5173`

## Environment Setup

### Backend (.env file)

Create a `.env` file in the root directory with:

```env
AZURE_OPENAI_ENDPOINT=https://your-endpoint.openai.azure.com/
AZURE_OPENAI_KEY=your-api-key
AZURE_MODEL_NAME=gpt-4o
AZURE_DEPLOYMENT_NAME=gpt-4o
```

### Frontend

The frontend automatically connects to `http://localhost:8081` by default.

To change the API URL, create a `.env` file in the root with:

```env
VITE_API_URL=http://localhost:8081
```

## Features

- 📊 Transaction analytics and spending insights
- 💬 AI-powered chatbot for expense queries
- 📈 Visual charts (donut, bar, line charts)
- 💰 Investment suggestions (Paytm Gold & Paytm Money)
- 🎯 Quick questions for common queries
- 📱 Responsive design

## Development

### Backend Dependencies

```bash
pip install -r requirements.txt
```

### Frontend Dependencies

```bash
npm install
```

## API Endpoints

- `GET /api/transactions` - Get user transactions
- `GET /api/analytics/categories` - Get category spending
- `POST /api/chatbot/query` - Send chatbot query
- `GET /health` - Health check

For full API documentation, visit `http://localhost:8081/docs` when the backend is running.

