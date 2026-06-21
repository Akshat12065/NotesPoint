import express from "express"
import cors from "cors"
import cookieParser from "cookie-parser"

const app = express()

app.use(
  cors({
    origin: process.env.CORS_ORIGIN,
    credentials: true,
  })
)

app.use(express.json({ limit: "16kb" }))
app.use(express.urlencoded({ extended: true, limit: "16kb" }))
app.use(express.static("public"))
app.use(cookieParser())

// ─── Routes ───────────────────────────────────────────────────────────────
import userRouter from "./routes/user.routes.js"
import noteRouter from "./routes/note.routes.js"

// Health check
app.get("/api/v1/health", (req, res) => {
  res.json({ success: true, data: { status: "Server is running" } })
})

app.use("/api/v1/auth", userRouter)
app.use("/api/v1", noteRouter)

// ─── Global error handler ─────────────────────────────────────────────────
app.use((err, req, res, next) => {
  const statusCode = err.statusCode || 500
  const message = err.message || "Internal Server Error"
  return res.status(statusCode).json({
    success: false,
    statusCode,
    message,
    errors: err.errors || [],
  })
})

export { app }
