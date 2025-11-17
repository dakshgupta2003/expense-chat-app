# ⚡ Quick Start Guide - MCP Auto-Start

## 🎯 What Changed?

Your backend now **automatically spawns the MCP server JAR** with Redash credentials - just like Cursor does!

---

## 🚀 Setup (3 Steps)

### **Step 1: Find Your MCP JAR Path**

```bash
# macOS/Linux
find ~ -name "mcp-server*.jar" 2>/dev/null

# Common location:
# /Users/dakshgupta/Library/Application Support/Cursor/mcp-servers/mcp-server.jar
```

### **Step 2: Update `.env` File**

Add these lines to `/Users/dakshgupta/Desktop/web_dev/expense-chat-app/.env`:

```bash
# MCP Server JAR Configuration
MCP_JAR_PATH=/absolute/path/to/your/mcp-server.jar

# Redash Configuration (from Cursor MCP settings)
REDASH_URL=http://10.84.84.143:5000
REDASH_API_KEY=your_actual_redash_api_key_here
```

### **Step 3: Start Your Server**

```bash
cd /Users/dakshgupta/Desktop/web_dev/expense-chat-app
npm run server
```

---

## ✅ Expected Output

```
1️⃣  Starting MCP Server JAR...
    ✅ Redash URL configured
    ✅ Redash API Key configured
    [MCP Server] Starting on port 8080...

2️⃣  Initializing Gemini AI...
    ✅ Gemini 2.5 Pro loaded

3️⃣  Connecting to MCP Server...
    ✅ Connected

4️⃣  Starting HTTP server...
    ✅ Backend ready on port 3001
```

---

## 🧪 Test It

```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Show me 2 recent transactions for userId 1417094886",
    "sessionId": "test-123"
  }'
```

---

## ⚙️ Configuration Variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MCP_JAR_PATH` | ✅ Yes | Path to MCP server JAR file |
| `REDASH_URL` | ✅ Yes | Your Redash instance URL |
| `REDASH_API_KEY` | ✅ Yes | Your Redash API key |
| `GEMINI_API_KEY` | ✅ Yes | Already configured |
| `MCP_AUTO_START` | ❌ No | Default: `true` |

---

## 🔍 Troubleshooting

### **Problem:** "JAR file not found"
**Solution:** Update `MCP_JAR_PATH` in `.env` with correct path

### **Problem:** "Java is not installed"
**Solution:** Install Java: `brew install openjdk@17` (macOS)

### **Problem:** "Port 8080 already in use"
**Solution:** Kill existing process: `lsof -i :8080` then `kill -9 <PID>`

### **Problem:** Want to run MCP server manually?
**Solution:** Set `MCP_AUTO_START=false` in `.env`

---

## 📚 Full Documentation

See `MCP_AUTO_START_SETUP.md` for complete documentation.

---

## 🎉 Benefits

✅ **One command** to start everything  
✅ **Automatic** Redash configuration  
✅ **Graceful** shutdown handling  
✅ **Unified** logs in one terminal  
✅ **No manual** MCP server management  

---

**Ready to go! 🚀**

