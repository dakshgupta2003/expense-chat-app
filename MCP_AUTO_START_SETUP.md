# 🚀 MCP Server Auto-Start Setup Guide

## 📋 Overview

Your expense-chat-app backend now **automatically spawns the MCP server JAR** with Redash credentials when you start the server. Just like how Cursor does it!

---

## ⚙️ Configuration

### 1️⃣ **Update Your `.env` File**

Add these lines to your `.env` file:

```bash
# MCP Server Configuration
MCP_SERVER_URL=http://localhost:8080/sse
MCP_SERVER_PORT=8080
MCP_JAR_PATH=/absolute/path/to/your/mcp-server.jar

# Redash Configuration (passed to MCP server)
REDASH_URL=http://10.84.84.143:5000
REDASH_API_KEY=your_actual_redash_api_key_here

# Optional: Disable auto-start if you want to run MCP server manually
# MCP_AUTO_START=false
```

### 2️⃣ **Find Your MCP Server JAR Path**

You need to find where Cursor stores your MCP server JAR file. Common locations:

**macOS/Linux:**
```bash
# Search for the JAR file
find ~ -name "mcp-server*.jar" 2>/dev/null

# Common Cursor locations:
~/Library/Application Support/Cursor/mcp-servers/
~/.cursor/mcp-servers/
```

**Example Path:**
```bash
MCP_JAR_PATH=/Users/dakshgupta/Library/Application Support/Cursor/mcp-servers/elasticsearch-mcp-server.jar
```

---

## 🎯 How It Works

### **Startup Sequence:**

```
1️⃣  Starting MCP Server JAR...
    ├─ Spawns Java process with your JAR
    ├─ Passes REDASH_URL as environment variable
    ├─ Passes REDASH_API_KEY as environment variable
    └─ Waits for server to be ready

2️⃣  Initializing Gemini AI...
    └─ Loads Gemini 2.5 Pro model

3️⃣  Connecting to MCP Server...
    └─ Connects to http://localhost:8080/sse

4️⃣  Starting HTTP server...
    └─ Your backend is ready on port 3001
```

### **Shutdown Sequence:**

```
💀 Graceful shutdown...
    ├─ Disconnect MCP client
    ├─ Stop MCP server JAR (SIGTERM)
    └─ Close HTTP server
```

---

## 🔧 Configuration Options

### **Required Environment Variables:**

| Variable | Description | Example |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Your Gemini API key | `AIzaSy...` |
| `MCP_JAR_PATH` | Path to MCP server JAR | `/path/to/mcp.jar` |
| `REDASH_URL` | Redash instance URL | `http://10.84.84.143:5000` |
| `REDASH_API_KEY` | Redash API key | `abcd1234...` |

### **Optional Environment Variables:**

| Variable | Description | Default |
|----------|-------------|---------|
| `MCP_AUTO_START` | Auto-start MCP server | `true` |
| `MCP_SERVER_PORT` | MCP server port | `8080` |
| `MCP_SERVER_URL` | MCP server URL | `http://localhost:8080/sse` |
| `PORT` | Backend server port | `3001` |

---

## 🚀 Usage

### **Start Your Server:**

```bash
cd expense-chat-app
npm run server
```

**Expected Output:**

```
================================================================================
🚀 Starting Expense Chat Backend Server...
================================================================================

1️⃣  Starting MCP Server JAR...
================================================================================
📦 JAR Path: /path/to/mcp-server.jar
🌐 Port: 8080
📊 Redash URL: http://10.84.84.143:5000
================================================================================

✅ Redash URL configured: http://10.84.84.143:5000
✅ Redash API Key configured: abcd1234...
[MCP Server] Starting MCP server on port 8080...
[MCP Server] Redash connection successful!

✅ MCP Server started successfully!

2️⃣  Initializing Gemini AI...
✅ Gemini AI initialized successfully!

3️⃣  Connecting to MCP Server...
🔗 Attempting to connect to: http://localhost:8080/sse
✅ Connected to MCP server successfully!

4️⃣  Starting HTTP server...

================================================================================
✅ EXPENSE CHAT BACKEND SERVER STARTED SUCCESSFULLY!
================================================================================

📍 Server Details:
   🌐 Server URL:        http://localhost:3001
   🔍 Health Check:      http://localhost:3001/health
   💬 Chat API:          http://localhost:3001/api/chat/message
   📊 MCP Status:        http://localhost:3001/api/chat/mcp-status

🔧 Configuration:
   🌍 Environment:       development
   🔗 MCP Server:        http://localhost:8080/sse
   🤖 Gemini Model:      gemini-2.5-pro
   🌐 CORS Origin:       http://localhost:5173

================================================================================
💡 Ready to receive chat messages!
================================================================================
```

---

## 🔍 Troubleshooting

### **Issue 1: JAR File Not Found**

**Error:**
```
❌ Failed to start MCP server: ENOENT
💡 JAR file not found at: /path/to/mcp.jar
```

**Solution:**
1. Find the correct JAR path:
   ```bash
   find ~ -name "mcp-server*.jar" 2>/dev/null
   ```
2. Update `MCP_JAR_PATH` in `.env`

---

### **Issue 2: Java Not Installed**

**Error:**
```
❌ Failed to start MCP server
💡 Java is not installed or not in PATH
```

**Solution:**
```bash
# Check Java installation
java -version

# Install Java (macOS)
brew install openjdk@17

# Install Java (Ubuntu/Debian)
sudo apt install openjdk-17-jdk
```

---

### **Issue 3: Port Already in Use**

**Error:**
```
[MCP Server Error] Address already in use: 8080
```

**Solution:**
1. Check what's using port 8080:
   ```bash
   lsof -i :8080
   ```
2. Kill the process:
   ```bash
   kill -9 <PID>
   ```
3. Or change the port in `.env`:
   ```bash
   MCP_SERVER_PORT=8081
   ```

---

### **Issue 4: Redash Connection Failed**

**Error:**
```
[MCP Server Error] Failed to connect to Redash
```

**Solution:**
1. Verify Redash URL is accessible:
   ```bash
   curl http://10.84.84.143:5000
   ```
2. Check your Redash API key:
   - Log in to Redash
   - Go to User Settings → API Key
   - Copy the correct key
3. Update `.env` with correct credentials

---

### **Issue 5: Manual MCP Server Mode**

If you prefer to run the MCP server manually (like in Cursor):

**Disable auto-start:**
```bash
# In .env
MCP_AUTO_START=false
```

**Start MCP server manually:**
```bash
export REDASH_URL=http://10.84.84.143:5000
export REDASH_API_KEY=your_api_key
java -jar /path/to/mcp-server.jar --server.port=8080
```

**Then start your backend:**
```bash
npm run server
```

---

## 🎯 Testing

### **1. Test Backend Health:**
```bash
curl http://localhost:3001/health
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Expense Chat Backend Server is running",
  "timestamp": "2025-11-09T10:30:00.000Z",
  "version": "1.0.0",
  "environment": "development",
  "mcpServer": {
    "isRunning": true,
    "uptime": 45,
    "url": "http://localhost:8080/sse"
  }
}
```

### **2. Test Chat Query:**
```bash
curl -X POST http://localhost:3001/api/chat/message \
  -H "Content-Type: application/json" \
  -d '{
    "message": "Show me 2 recent transactions for userId 1417094886",
    "sessionId": "test-123"
  }'
```

---

## ✅ Benefits

| Feature | Before | After |
|---------|--------|-------|
| **Startup** | Manual - Start MCP server separately | ✅ Automatic - One command |
| **Redash Config** | Configured in Cursor UI | ✅ In `.env` file |
| **Process Management** | Manual | ✅ Automatic lifecycle |
| **Shutdown** | Kill processes manually | ✅ Graceful cleanup |
| **Logs** | Separate terminals | ✅ Unified output |

---

## 📝 Complete `.env` Example

```bash
# =============================================================================
# Expense Chat App Configuration
# =============================================================================

# Gemini AI Configuration
GEMINI_API_KEY=AIzaSyDGh2Ec3BBvaEeiwrnL2VXPPrffJGuUAtk

# MCP Server Configuration
MCP_SERVER_URL=http://localhost:8080/sse
MCP_SERVER_PORT=8080
MCP_JAR_PATH=/Users/dakshgupta/Library/Application Support/Cursor/mcp-servers/mcp-server.jar
MCP_AUTO_START=true

# Redash Configuration
REDASH_URL=http://10.84.84.143:5000
REDASH_API_KEY=your_actual_redash_api_key_here

# Frontend Configuration
FRONTEND_URL=http://localhost:5173

# Server Configuration
PORT=3001
NODE_ENV=development
```

---

## 🎉 Done!

Your expense-chat-app now works exactly like Cursor's MCP server integration! 🚀

**Next Steps:**
1. Find your MCP server JAR path
2. Update `.env` with correct paths and credentials
3. Run `npm run server`
4. Test with a chat query

**Happy Coding! 💻**

