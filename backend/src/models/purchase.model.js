import mongoose from "mongoose"

const purchaseSchema = new mongoose.Schema(
  {
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Buyer ID is required"],
    },
    noteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Note",
      required: [true, "Note ID is required"],
    },
    title: { type: String, required: true },
    classLevel: { type: String, required: true },
    subject: { type: String, required: true },
    price: { type: String, required: true },
    purchasedOn: { type: String, required: true },
    rated: { type: Boolean, default: false },
    razorpayOrderId: { type: String, default: "" },
    razorpayPaymentId: { type: String, default: "" },
    paymentStatus: {
      type: String,
      enum: ["pending", "paid", "failed"],
      default: "pending",
    },
  },
  { timestamps: true }
)

export const Purchase = mongoose.model("Purchase", purchaseSchema)
