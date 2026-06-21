import mongoose from "mongoose"

const reviewSchema = new mongoose.Schema(
  {
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: [true, "Note ID is required"],
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Buyer ID is required"],
    },
    buyerName: { type: String, required: true },
    rating: { type: Number, required: [true, "Rating is required"], min: 1, max: 5 },
    comment: { type: String, default: "" },
  },
  { timestamps: true }
)

// A buyer can only review a note once
reviewSchema.index({ noteId: 1, buyerId: 1 }, { unique: true })

export const Review = mongoose.model("Review", reviewSchema)
