import mongoose from "mongoose"

const noteSchema = new mongoose.Schema(
  {
    classLevel: { type: String, required: [true, "Class level is required"] },
    subject: { type: String, required: [true, "Subject is required"] },
    topic: { type: String, required: [true, "Topic is required"] },
    title: { type: String, required: [true, "Title is required"] },
    author: { type: String, required: [true, "Author name is required"] },
    price: { type: String, required: [true, "Price is required"] },
    rating: { type: Number, default: 0 },
    pages: { type: Number, required: [true, "Pages count is required"] },
    reviewCount: { type: Number, default: 0 },
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    sellerNoteId: { type: mongoose.Schema.Types.ObjectId, ref: "SellerNote" },
    // Cloudinary
    pdfUrl: { type: String, default: "" },
    pdfPublicId: { type: String, default: "" },
    coverUrl: { type: String, default: "" },
    coverPublicId: { type: String, default: "" },
  },
  { timestamps: true }
)

noteSchema.index({ classLevel: 1, subject: 1 })

export const Note = mongoose.model("Note", noteSchema)
