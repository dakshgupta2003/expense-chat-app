import { spawn } from 'child_process';
import { existsSync } from 'fs';
import config from '../config/env.js';
import { fileURLToPath } from 'url';
import { dirname } from 'path';

/**
 * MCP Server Manager
 * Handles spawning and managing the MCP server JAR process
 */
class MCPServerManager {
  constructor() {
    this.process = null;
    this.isRunning = false;
    this.startTime = null;
  }

  /**
   * Start the MCP server JAR with Redash configuration
   */
  async start() {
    // Check if JAR path is configured
    if (!config.mcpServer.jarPath) {
      console.log('⚠️  MCP_JAR_PATH not configured in .env');
      console.log('   Assuming MCP server is already running externally...');
      return false;
    }

    // Check if already running
    if (this.isRunning && this.process) {
      console.log('✅ MCP server is already running');
      return true;
    }

    console.log('\n' + '='.repeat(80));
    console.log('🚀 Starting MCP Server JAR...');
    console.log('='.repeat(80));
    console.log(`📦 JAR Path: ${config.mcpServer.jarPath}`);
    console.log(`🌐 Port: ${config.mcpServer.port}`);
    console.log(`📊 Redash URL: ${config.redash.url || 'Not configured'}`);
    console.log('='.repeat(80) + '\n');

    try {
      // Build Java arguments
      const javaArgs = [
        '-jar',
        config.mcpServer.jarPath,
        `--server.port=${config.mcpServer.port}`,
      ];

      // Build environment variables for the spawned process
      const env = {
        ...process.env,
        PORT: config.mcpServer.port.toString(),
      };

      // Add Redash configuration if provided
      if (config.redash.url) {
        env.REDASH_URL = config.redash.url;
        console.log(`✅ Redash URL configured: ${config.redash.url}`);
      }

      if (config.redash.apiKey) {
        env.REDASH_API_KEY = config.redash.apiKey;
        console.log(`✅ Redash API Key configured: ${config.redash.apiKey.substring(0, 10)}...`);
      }

      // Determine Java executable path
      // Prefer Java 21 if available (required for MCP server)
      const javaHome21 = '/Users/dakshgupta/Library/Java/JavaVirtualMachines/jbr-21.0.8/Contents/Home/bin/java';
      const javaHome23 = '/Library/Java/JavaVirtualMachines/jdk-23.jdk/Contents/Home/bin/java';
      
      let javaExecutable = 'java';
      if (existsSync(javaHome21)) {
        javaExecutable = javaHome21;
        console.log(`✅ Using Java 21: ${javaHome21}`);
      } else if (existsSync(javaHome23)) {
        javaExecutable = javaHome23;
        console.log(`✅ Using Java 23: ${javaHome23}`);
      }

      // Spawn the Java process
      this.process = spawn(javaExecutable, javaArgs, {
        env,
        stdio: ['ignore', 'pipe', 'pipe'], // Capture stdout and stderr
        detached: false,
      });

      this.startTime = new Date();

      // Handle stdout
      this.process.stdout.on('data', (data) => {
        const output = data.toString().trim();
        if (output) {
          console.log(`[MCP Server] ${output}`);
        }
      });

      // Handle stderr
      this.process.stderr.on('data', (data) => {
        const error = data.toString().trim();
        if (error) {
          console.error(`[MCP Server Error] ${error}`);
        }
      });

      // Handle process exit
      this.process.on('exit', (code, signal) => {
        this.isRunning = false;
        const uptime = this.startTime ? Math.floor((Date.now() - this.startTime.getTime()) / 1000) : 0;
        
        if (code === 0) {
          console.log(`\n✅ MCP server exited successfully (uptime: ${uptime}s)`);
        } else {
          console.error(`\n❌ MCP server exited with code ${code} (signal: ${signal}, uptime: ${uptime}s)`);
        }
      });

      // Handle process errors
      this.process.on('error', (error) => {
        this.isRunning = false;
        console.error('\n❌ Failed to start MCP server:', error.message);
        
        if (error.code === 'ENOENT') {
          console.error('💡 Java is not installed or not in PATH');
        } else if (error.message.includes('ENOENT')) {
          console.error('💡 JAR file not found at:', config.mcpServer.jarPath);
        }
      });

      // Mark as running
      this.isRunning = true;

      // Wait for server to be ready (give it some time to start)
      await this.waitForReady(30000); // 30 seconds timeout

      console.log('\n✅ MCP Server started successfully!\n');
      return true;
    } catch (error) {
      console.error('❌ Error starting MCP server:', error.message);
      this.isRunning = false;
      return false;
    }
  }

  /**
   * Wait for MCP server to be ready
   */
  async waitForReady(timeout = 30000) {
    const startTime = Date.now();
    const checkInterval = 500; // Check every 500ms

    return new Promise((resolve, reject) => {
      const checkServer = async () => {
        try {
          // Try to fetch the SSE endpoint
          const response = await fetch(config.mcpServer.url, {
            method: 'GET',
            headers: { 'Accept': 'text/event-stream' },
          }).catch(() => null);

          if (response && response.ok) {
            clearInterval(intervalId);
            resolve(true);
            return;
          }
        } catch (error) {
          // Server not ready yet
        }

        // Check timeout
        if (Date.now() - startTime > timeout) {
          clearInterval(intervalId);
          console.warn('⚠️  MCP server did not respond within timeout, but may still be starting...');
          resolve(true); // Don't fail, just continue
        }
      };

      const intervalId = setInterval(checkServer, checkInterval);
      checkServer(); // Check immediately
    });
  }

  /**
   * Stop the MCP server
   */
  async stop() {
    if (!this.process || !this.isRunning) {
      console.log('ℹ️  MCP server is not running');
      return true;
    }

    console.log('\n🛑 Stopping MCP server...');

    return new Promise((resolve) => {
      this.process.once('exit', () => {
        this.process = null;
        this.isRunning = false;
        console.log('✅ MCP server stopped');
        resolve(true);
      });

      // Try graceful shutdown first
      this.process.kill('SIGTERM');

      // Force kill after 5 seconds if still running
      setTimeout(() => {
        if (this.isRunning) {
          console.log('⚠️  Force killing MCP server...');
          this.process.kill('SIGKILL');
        }
      }, 5000);
    });
  }

  /**
   * Get server status
   */
  getStatus() {
    return {
      isRunning: this.isRunning,
      startTime: this.startTime,
      uptime: this.startTime ? Math.floor((Date.now() - this.startTime.getTime()) / 1000) : 0,
      pid: this.process?.pid,
      jarPath: config.mcpServer.jarPath,
      port: config.mcpServer.port,
      url: config.mcpServer.url,
    };
  }
}

// Export singleton instance
const mcpServerManager = new MCPServerManager();
export default mcpServerManager;

