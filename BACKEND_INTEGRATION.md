# Backend Integration Guide

The frontend has been successfully integrated with the backend API!

## ✅ What's Been Done

1. **API Service Created** (`src/services/api.js`)
   - Fetches transactions from backend
   - Fetches spending summary
   - Sends chat queries to backend chatbot
   - Transforms backend data format to frontend format

2. **App.jsx Updated**
   - Now fetches real data from backend on load
   - Shows loading state while fetching
   - Handles errors gracefully with retry option
   - Calculates balance from transactions

3. **ChatModal Updated**
   - Now uses backend chatbot API instead of mock responses
   - Shows loading indicator while waiting for response
   - Handles API errors gracefully

## 🔧 Configuration

The frontend is configured to connect to `http://localhost:8000` by default.

To change the backend URL, create a `.env` file in the `expense-chat-app` directory:

```env
VITE_API_URL=http://localhost:8000
```

## 🚀 Running the Application

### 1. Start Backend
```bash
cd hackathon
./start_backend.sh
```

Backend will run on: http://localhost:8000

### 2. Start Frontend
```bash
cd hackathon/frontend2/expense-chat-app
npm run dev
```

Frontend will run on: http://localhost:5173

## 📊 Data Flow

1. **Transactions**: Frontend fetches from `/api/transactions?user_id=14869243`
2. **Summary**: Frontend fetches from `/api/analytics/summary?user_id=14869243`
3. **Chat**: Frontend sends queries to `/api/chatbot/query`

## 🔄 Data Transformation

The backend returns transactions in this format:
- Amount in paisa (e.g., 320000 = ₹3,200)
- Timestamp in milliseconds
- Category in `tags.tag` field

The frontend transforms this to:
- Amount in rupees (converted from paisa)
- ISO date string
- Frontend-friendly category names and colors

## 🐛 Troubleshooting

### Frontend shows "Failed to load transactions"
- Make sure backend is running on http://localhost:8000
- Check browser console for CORS errors
- Verify backend CORS settings allow requests from http://localhost:5173

### Chatbot not responding
- Verify Azure OpenAI credentials are set in backend `.env` file
- Check backend logs for API errors
- Make sure backend chatbot endpoint is working (test at http://localhost:8000/docs)

### Transactions not showing
- Check if backend is generating transactions for user_id `14869243`
- Verify API endpoint is accessible: http://localhost:8000/api/transactions?user_id=14869243
- Check browser Network tab for failed requests

## 📝 Notes

- Default user ID is `14869243` (can be changed in `App.jsx`)
- Balance is calculated from transactions (you may want to add a balance endpoint)
- Transactions are sorted by date (newest first)
- Category mapping handles common categories, others default to gray

