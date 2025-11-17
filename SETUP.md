# 🚀 Expense Chat App - Setup Guide

## Prerequisites

Before running the application, ensure you have:

1. ✅ **Node.js** (v18 or higher)
2. ✅ **Elasticsearch MCP Server** running on `http://localhost:8080/sse`
3. ✅ **Gemini API Key** from Google AI Studio

---

## 📋 Step-by-Step Setup

### 1. Install Dependencies

```bash
cd expense-chat-app
npm install
```

### 2. Configure Environment Variables

The `.env` file has been created for you. You need to add your Gemini API key:

1. **Get Gemini API Key:**
   - Visit: https://aistudio.google.com/app/apikey
   - Sign in with your Google account
   - Click "Create API Key"
   - Copy the API key

2. **Update `.env` file:**

```bash
# Open the .env file
nano .env

# Replace this line:
GEMINI_API_KEY=REPLACE_WITH_YOUR_GEMINI_API_KEY

# With your actual API key:
GEMINI_API_KEY=AIzaSy...your_actual_key
```

**Current Configuration:**
```env
GEMINI_API_KEY=REPLACE_WITH_YOUR_GEMINI_API_KEY  # ⚠️ UPDATE THIS!
MCP_SERVER_URL=http://localhost:8080/sse         # ✅ Already configured
PORT=3001
NODE_ENV=development
FRONTEND_URL=http://localhost:5173
```

### 3. Verify MCP Server is Running

Your Elasticsearch MCP server must be running before starting the backend.

**Check if it's running:**
```bash
curl http://localhost:8080/sse
```

If you get a response, it's running! ✅

If not, start your MCP server first.

---

## 🎯 Running the Application

### Option 1: Run Everything Together (Recommended)

```bash
npm run dev:all
```

This starts both:
- 🔧 Backend server on `http://localhost:3001`
- 🎨 Frontend dev server on `http://localhost:5173`

### Option 2: Run Separately

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run dev
```

---

## ✅ Verify Setup

### 1. Backend Health Check
```bash
curl http://localhost:3001/health
```

Expected response:
```json
{
  "success": true,
  "message": "Expense Chat Backend is running",
  "environment": "development"
}
```

### 2. MCP Connection Status
```bash
curl http://localhost:3001/api/chat/mcp-status
```

### 3. Test Chat Query
```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Show me 2 recent transactions this month for the userId 1417094886",
    "sessionId": "test-123"
  }'
```

---

## 🐛 Troubleshooting

### Issue: "Missing required environment variables: GEMINI_API_KEY"

**Solution:** Make sure you updated the `.env` file with your actual Gemini API key.

### Issue: "Failed to connect to MCP server"

**Solution:** 
1. Check if MCP server is running: `curl http://localhost:8080/sse`
2. Verify the URL in `.env` matches your MCP server URL
3. Check Cursor's MCP config: `cat ~/.cursor/mcp.json`

### Issue: "No transactions found"

**Possible Causes:**
1. MCP server not connected to Elasticsearch
2. Elasticsearch doesn't have data for the specified userId
3. Date range doesn't match available data

**Solution:** Try a broader query first:
```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Show me recent transactions",
    "sessionId": "test-123"
  }'
```

### Issue: Backend starts but queries fail

**Check logs:** The backend prints detailed logs for each step:
```
📅 Step 1: Parsing dates...
📋 Step 2: Getting Elasticsearch schema...
🖥️  Step 3: Getting ES hosts...
📑 Step 4: Getting ES indices...
🔍 Step 5: Generating Elasticsearch query...
⚡ Step 6: Executing Elasticsearch search...
```

Look for errors in any of these steps.

---

## 📁 Project Structure

```
expense-chat-app/
├── server/                  # Backend (Express + Gemini + MCP)
│   ├── config/
│   │   └── env.js          # Environment configuration
│   ├── routes/
│   │   └── chat.js         # API routes
│   ├── services/
│   │   ├── chatService.js  # Main chat workflow
│   │   ├── geminiService.js # Gemini AI integration
│   │   └── mcpClient.js    # MCP client for Elasticsearch
│   └── index.js            # Server entry point
├── src/                    # Frontend (React + Vite)
├── .env                    # Environment variables (YOU NEED TO UPDATE THIS!)
├── .env.example           # Template
└── SETUP.md               # This file
```

---

## 🔑 Important Notes

1. **Never commit `.env` file** - It's already in `.gitignore`
2. **MCP Server Required** - Backend won't work without it
3. **Gemini API Key** - Free tier available, but has rate limits
4. **Port 3001** - Backend runs here (frontend uses 5173)

---

## 🎉 Success!

If everything is set up correctly:

1. ✅ Backend server running on `http://localhost:3001`
2. ✅ Frontend running on `http://localhost:5173`
3. ✅ MCP server connected
4. ✅ Gemini AI responding
5. ✅ Queries returning results

You should see transaction data when querying!

---

## 📞 Need Help?

Check the backend logs - they're very detailed and will show you exactly where things are failing.

Common startup logs:
```
🚀 Starting Expense Chat Backend Server...
1️⃣  Initializing Gemini AI...
2️⃣  Connecting to MCP Server...
3️⃣  Starting HTTP server...
✅ EXPENSE CHAT BACKEND SERVER STARTED SUCCESSFULLY!
```

