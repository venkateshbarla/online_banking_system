import express from "express";
import cors from "cors";
import path from "path";
import http from "http";
import { spawn } from "child_process";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const JAVA_PORT = 8085;

app.use(cors());

// Function to start the Java Backend Server
let javaProcess: ReturnType<typeof spawn> | null = null;

function startJavaBackend() {
  console.log(`☕ Launching Java Banking Backend on port ${JAVA_PORT}...`);

  if (javaProcess) {
    try {
      javaProcess.kill("SIGKILL");
    } catch {
      // ignore
    }
    javaProcess = null;
  }

  javaProcess = spawn("java", ["-cp", "backend/bin", "com.nexa.bank.BankingServer"], {
    stdio: "inherit",
    cwd: process.cwd(),
    env: { ...process.env, JAVA_PORT: String(JAVA_PORT) },
  });

  javaProcess.on("error", (err) => {
    console.error("❌ Java process failed to start:", err);
  });

  javaProcess.on("exit", (code, signal) => {
    if (signal === "SIGKILL" || signal === "SIGTERM") {
      return;
    }
    console.warn(`⚠️ Java process exited with code ${code}. Restarting in 2s...`);
    setTimeout(startJavaBackend, 2000);
  });
}

function cleanup() {
  if (javaProcess) {
    try {
      javaProcess.kill("SIGKILL");
    } catch {
      // ignore
    }
    javaProcess = null;
  }
}

process.on("exit", cleanup);
process.on("SIGINT", () => {
  cleanup();
  process.exit(0);
});
process.on("SIGTERM", () => {
  cleanup();
  process.exit(0);
});

// Start Java Backend
startJavaBackend();

// Proxy all /api/* requests directly to Java Backend
app.use("/api", (req, res) => {
  const options: http.RequestOptions = {
    hostname: "127.0.0.1",
    port: JAVA_PORT,
    path: req.originalUrl,
    method: req.method,
    headers: { ...req.headers, host: `127.0.0.1:${JAVA_PORT}` },
  };

  const proxyReq = http.request(options, (proxyRes) => {
    res.writeHead(proxyRes.statusCode || 500, proxyRes.headers);
    proxyRes.pipe(res, { end: true });
  });

  proxyReq.on("error", (err) => {
    console.error("Proxy error connecting to Java Backend:", err?.message || err);
    if (!res.headersSent) {
      res.status(502).json({
        success: false,
        message: "Java Backend process is initializing. Please try again in a few seconds.",
      });
    }
  });

  req.pipe(proxyReq, { end: true });
});

// Start Server Setup with Vite / Static Serving
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*all", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🚀 Nexa Gateway Server running on http://0.0.0.0:${PORT} (Connected to Java 17 Backend on port ${JAVA_PORT})`);
  });
}

startServer();
