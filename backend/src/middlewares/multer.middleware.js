import multer from "multer"

// Memory storage — buffers are streamed directly to Cloudinary (no tmp disk writes)
const storage = multer.memoryStorage()

export const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 }, // 20 MB
})
