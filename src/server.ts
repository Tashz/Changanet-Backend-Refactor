// 1. Instrumentación (Debe ser lo primero siempre)
import "./instrument.js"; 

// 2. Variables de entorno
import dotenv from "dotenv";
dotenv.config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env' });

// 3. Importaciones Core
import express, { Request, Response, NextFunction } from "express";
import http from "http";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import compression from "compression";
import session from "express-session";
import passport from "passport";
import { Server as SocketIOServer } from "socket.io";
import * as Sentry from "@sentry/node";
import { RateLimiterMemory } from "rate-limiter-flexible";

// 4. Importaciones Locales
import { prisma } from "./config/prisma.js"; // Usamos el singleton
import { initializeSocketIO } from "./socket.js";

// 5. Importaciones de Rutas
import authRoutes from "./routes/authRoutes.js";
import professionalsRoutes from "./routes/professionalsRoutes.js";
import profileRoutes from "./routes/profileRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import rankingRoutes from "./routes/rankingRoutes.js";
import paymentRoutes from "./routes/paymentRoutes.js";
import availabilityRoutes from "./routes/availabilityRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import contactRoutes from "./routes/contactRoutes.js";
import newsletterRoutes from "./routes/newsletterRoutes.js";
import recurringServiceRoutes from "./routes/recurringServiceRoutes.js";
import quoteRoutes from "./routes/quoteRoutes.js";

// --- INICIALIZACIÓN ---
const app = express();
const server = http.createServer(app);
const PORT = process.env.PORT || 3002;

// --- SEGURIDAD & MIDDLEWARE ---

// Helmet: Seguridad básica de cabeceras
app.use(helmet({
  contentSecurityPolicy: false, // Habilitar si decides usar CSP estricto más adelante
  crossOriginEmbedderPolicy: false
}));

// Compression & Logging
app.use(compression());
app.use(morgan("combined"));

// Parsing del Body
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// CORS
const allowedOrigins = [
  "http://localhost:5173", 
  "http://localhost:3000", 
  process.env.FRONTEND_URL
].filter((origin): origin is string => !!origin);

app.use(cors({
  origin: allowedOrigins,
  credentials: true
}));

// Rate Limiter (En memoria)
const rateLimiter = new RateLimiterMemory({
  points: process.env.NODE_ENV === "production" ? 30 : 5000, // Puntos por duración
  duration: 60, // Segundos
});

// Middleware de Rate Limit
app.use((req, res, next) => {
  rateLimiter.consume(req.ip as string)
    .then(() => next())
    .catch(() => res.status(429).json({ error: "Too Many Requests" }));
});

// Sesiones
// TODO: Para producción real, cambiar MemoryStore por RedisStore (redis está en tus deps)
app.use(session({
  secret: process.env.SESSION_SECRET || "changanet-secret-dev",
  resave: false,
  saveUninitialized: false,
  cookie: { 
    secure: process.env.NODE_ENV === "production", // true solo si hay HTTPS
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 horas
  }
}));

// Autenticación
app.use(passport.initialize());
app.use(passport.session());

// --- RUTAS ---

app.get("/", (req, res) => {
  res.json({ status: "OK", message: "Changánet API v1.0 (Stable)" });
});

app.get("/health", (req, res) => {
  // Check básico de salud
  res.status(200).json({ status: "UP", timestamp: new Date() });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/professionals', professionalsRoutes);
app.use('/api/services', serviceRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/ranking', rankingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/availability', availabilityRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/newsletter', newsletterRoutes);
app.use('/api/recurring-services', recurringServiceRoutes);
app.use('/api/quotes', quoteRoutes);

// --- SOCKET.IO ---
const io = new SocketIOServer(server, {
  cors: {
    origin: allowedOrigins,
    methods: ["GET", "POST"],
    credentials: true
  }
});

initializeSocketIO(io); 

// --- MANEJO DE ERRORES ---

// 1. Sentry Error Handler (Debe ir DESPUÉS de los controladores y ANTES del error handler global)
Sentry.setupExpressErrorHandler(app);

// 2. Global Error Handler
app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("❌ Error Global:", err);
  const status = err.status || 500;
  const message = err.message || "Internal Server Error";
  
  res.status(status).json({ 
    error: message, 
    details: process.env.NODE_ENV === 'development' ? err : undefined 
  });
});

// --- INICIO DEL SERVIDOR ---

server.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});

// --- GRACEFUL SHUTDOWN ---
// Cierra la conexión a la DB correctamente al matar el proceso
const shutdown = async () => {
  console.log('Apagando servidor...');
  await prisma.$disconnect();
  server.close(() => {
    console.log('Servidor cerrado.');
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);