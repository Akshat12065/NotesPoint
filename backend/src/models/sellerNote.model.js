import mongoose from "mongoose"

const sellerNoteSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Seller ID is required"],
    },
    title: { type: String, required: [true, "Title is required"] },
    subject: { type: String, required: [true, "Subject is required"] },
    classLevel: { type: String, required: [true, "Class level is required"] },
    topic: { type: String, required: [true, "Topic is required"] },
    price: { type: String, required: [true, "Price is required"] },
    rating: { type: Number, default: 0 },
    sold: { type: Number, default: 0 },
    revenue: { type: String, default: "Rs 0" },
    feedback: { type: String, default: "No feedback yet." },
    pages: { type: Number, default: 1 },
    reviewCount: { type: Number, default: 0 },
    // Cloudinary
    pdfUrl: { type: String, default: "" },
    pdfPublicId: { type: String, default: "" },
    coverUrl: { type: String, default: "" },
    coverPublicId: { type: String, default: "" },
    // Back-link to the marketplace note
    marketNoteId: { type: mongoose.Schema.Types.ObjectId, ref: "Note" },
  },
  { timestamps: true }
)

export const SellerNote = mongoose.model("SellerNote", sellerNoteSchema)
