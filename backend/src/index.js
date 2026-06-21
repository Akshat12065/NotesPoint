import "dotenv/config"
import connectDB from "./db/index.js"
import { app } from "./app.js"
import { seedDatabase } from "./seed.js"

const PORT = process.env.PORT || 5000

connectDB()
  .then(async () => {
    await seedDatabase()
    app.listen(PORT, () => {
      console.log(`🚀  NotesPoint server running at http://localhost:${PORT}`)
    })
  })
  .catch((err) => {
    console.error("❌  Server failed to start:", err.message)
    process.exit(1)
  })
