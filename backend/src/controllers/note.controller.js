import { Note } from "../models/note.model.js"
import { Review } from "../models/review.model.js"
import { Purchase } from "../models/purchase.model.js"
import { SellerNote } from "../models/sellerNote.model.js"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"
import { uploadOnCloudinary } from "../utils/cloudinary.js"
import Razorpay from "razorpay"
import crypto from "crypto"

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || "rzp_test_placeholder",
  key_secret: process.env.RAZORPAY_KEY_SECRET || "placeholder_secret",
})

// ─── Helpers ──────────────────────────────────────────────────────────────
const toNote = (doc) => ({
  id: doc._id,
  classLevel: doc.classLevel,
  subject: doc.subject,
  topic: doc.topic,
  title: doc.title,
  author: doc.author,
  price: doc.price,
  rating: doc.rating,
  pages: doc.pages,
  coverUrl: doc.coverUrl || "",
  pdfUrl: doc.pdfUrl || "",
  reviewCount: doc.reviewCount || 0,
})

const toReview = (doc) => ({
  id: doc._id,
  noteId: doc.noteId,
  buyerName: doc.buyerName,
  rating: doc.rating,
  comment: doc.comment,
  createdAt: doc.createdAt,
})

const toPurchase = (doc) => ({
  id: doc._id,
  title: doc.title,
  classLevel: doc.classLevel,
  subject: doc.subject,
  purchasedOn: doc.purchasedOn,
  price: doc.price,
  noteId: doc.noteId,
  rated: doc.rated || false,
  paymentStatus: doc.paymentStatus || "pending",
  razorpayOrderId: doc.razorpayOrderId || "",
})

const toSellerNote = (doc) => ({
  id: doc._id,
  title: doc.title,
  subject: doc.subject,
  classLevel: doc.classLevel,
  topic: doc.topic,
  price: doc.price,
  rating: doc.rating,
  sold: doc.sold,
  revenue: doc.revenue,
  feedback: doc.feedback,
  pages: doc.pages,
  coverUrl: doc.coverUrl || "",
  pdfUrl: doc.pdfUrl || "",
  reviewCount: doc.reviewCount || 0,
})

// ─── GET /api/v1/options ──────────────────────────────────────────────────
const getOptions = asyncHandler(async (req, res) => {
  return res.json(
    new ApiResponse(200, {
      classOptions: ["8", "9", "10", "11", "12"],
      subjectOptions: {
        8: ["Mathematics", "Science", "Social Studies", "English"],
        9: ["Mathematics", "Physics Basics", "Chemistry Basics", "Biology"],
        10: ["Mathematics", "Science", "History", "English Grammar"],
        11: ["Physics", "Chemistry", "Mathematics", "Accountancy", "Economics"],
        12: ["Physics", "Chemistry", "Biology", "Business Studies", "Political Science"],
      },
    }, "Options fetched successfully")
  )
})

// ─── GET /api/v1/notes ────────────────────────────────────────────────────
const getAllNotes = asyncHandler(async (req, res) => {
  const { classLevel, subject, topic } = req.query

  const filter = {}
  if (classLevel) filter.classLevel = classLevel
  if (subject) filter.subject = subject

  let notes = await Note.find(filter).lean()

  if (topic) {
    const q = topic.trim().toLowerCase()
    notes = notes.filter(
      (n) => n.topic.toLowerCase().includes(q) || n.title.toLowerCase().includes(q)
    )
  }

  return res.json(new ApiResponse(200, notes.map(toNote), "Notes fetched successfully"))
})

// ─── GET /api/v1/notes/:id/reviews ───────────────────────────────────────
const getNoteReviews = asyncHandler(async (req, res) => {
  const reviews = await Review.find({ noteId: req.params.id })
    .sort({ createdAt: -1 })
    .lean()

  return res.json(new ApiResponse(200, reviews.map(toReview), "Reviews fetched successfully"))
})

// ─── POST /api/v1/notes/:id/review ───────────────────────────────────────
const submitReview = asyncHandler(async (req, res) => {
  const { buyerName, rating, comment } = req.body
  const buyerId = req.user._id

  if (!rating) throw new ApiError(400, "Rating is required.")

  const purchase = await Purchase.findOne({ buyerId, noteId: req.params.id })
  if (!purchase) {
    throw new ApiError(403, "You must purchase this note before reviewing.")
  }
  if (purchase.rated) {
    throw new ApiError(409, "You have already rated this note.")
  }

  const review = await Review.create({
    noteId: req.params.id,
    buyerId,
    buyerName: buyerName || "Anonymous",
    rating,
    comment: comment || "",
  })

  // Recalculate average rating
  const allReviews = await Review.find({ noteId: req.params.id }).lean()
  const avg = allReviews.reduce((s, r) => s + r.rating, 0) / allReviews.length
  const avgRounded = Math.round(avg * 10) / 10

  await Note.findByIdAndUpdate(req.params.id, {
    rating: avgRounded,
    reviewCount: allReviews.length,
  })

  // Sync seller note
  const note = await Note.findById(req.params.id).lean()
  if (note?.sellerNoteId) {
    await SellerNote.findByIdAndUpdate(note.sellerNoteId, {
      rating: avgRounded,
      reviewCount: allReviews.length,
      feedback: comment || `${allReviews.length} review(s). Avg rating: ${avgRounded}★`,
    })
  }

  await Purchase.findByIdAndUpdate(purchase._id, { rated: true })

  return res
    .status(201)
    .json(new ApiResponse(201, toReview(review.toObject()), "Review submitted successfully"))
})

// ─── POST /api/v1/notes/:id/buy ───────────────────────────────────────────
const buyNote = asyncHandler(async (req, res) => {
  const buyerId = req.user._id
  const note = await Note.findById(req.params.id).lean()
  if (!note) throw new ApiError(404, "Note not found.")

  const alreadyBought = await Purchase.findOne({ buyerId, noteId: note._id })
  if (alreadyBought) throw new ApiError(409, "You have already purchased this note.")

  const priceNum = parseInt(String(note.price).replace(/[^0-9]/g, "")) || 1

  let razorpayOrderId = ""
  try {
    const order = await razorpay.orders.create({
      amount: priceNum * 100,
      currency: "INR",
      receipt: `np_${Date.now()}`,
      notes: { noteId: String(note._id), buyerId: String(buyerId) },
    })
    razorpayOrderId = order.id
  } catch (rzpErr) {
    console.warn("Razorpay order creation failed (check keys):", rzpErr.message)
  }

  const today = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const purchase = await Purchase.create({
    buyerId,
    noteId: note._id,
    title: note.title,
    classLevel: note.classLevel,
    subject: note.subject,
    price: note.price,
    purchasedOn: today,
    razorpayOrderId,
    paymentStatus: "pending",
  })

  return res.status(201).json(
    new ApiResponse(
      201,
      {
        ...toPurchase(purchase.toObject()),
        razorpayOrderId,
        razorpayKeyId: process.env.RAZORPAY_KEY_ID || "",
        amount: priceNum * 100,
        currency: "INR",
        noteName: note.title,
      },
      "Order created successfully"
    )
  )
})

// ─── POST /api/v1/payment/verify ─────────────────────────────────────────
const verifyPayment = asyncHandler(async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, purchaseId } = req.body

  const keySecret = process.env.RAZORPAY_KEY_SECRET || "placeholder_secret"
  const body = razorpay_order_id + "|" + razorpay_payment_id
  const expectedSig = crypto.createHmac("sha256", keySecret).update(body).digest("hex")

  if (expectedSig !== razorpay_signature) {
    await Purchase.findByIdAndUpdate(purchaseId, { paymentStatus: "failed" })
    throw new ApiError(400, "Payment verification failed.")
  }

  const purchase = await Purchase.findByIdAndUpdate(
    purchaseId,
    { paymentStatus: "paid", razorpayPaymentId: razorpay_payment_id },
    { new: true }
  ).lean()

  // Update seller stats
  const note = await Note.findById(purchase.noteId).lean()
  if (note?.sellerNoteId) {
    const sNote = await SellerNote.findById(note.sellerNoteId)
    if (sNote) {
      sNote.sold += 1
      const prevRev = parseInt(String(sNote.revenue).replace(/[^0-9]/g, "")) || 0
      const priceNum = parseInt(String(purchase.price).replace(/[^0-9]/g, "")) || 0
      sNote.revenue = `Rs ${(prevRev + priceNum).toLocaleString("en-IN")}`
      await sNote.save()
    }
  }

  return res.json(new ApiResponse(200, toPurchase(purchase), "Payment verified successfully"))
})

// ─── GET /api/v1/purchases ────────────────────────────────────────────────
const getUserPurchases = asyncHandler(async (req, res) => {
  const purchases = await Purchase.find({ buyerId: req.user._id })
    .sort({ createdAt: -1 })
    .lean()

  return res.json(new ApiResponse(200, purchases.map(toPurchase), "Purchases fetched successfully"))
})

// ─── GET /api/v1/seller/notes ─────────────────────────────────────────────
const getSellerNotes = asyncHandler(async (req, res) => {
  const notes = await SellerNote.find({ sellerId: req.user._id })
    .sort({ createdAt: -1 })
    .lean()

  return res.json(
    new ApiResponse(200, notes.map(toSellerNote), "Seller notes fetched successfully")
  )
})

// ─── POST /api/v1/seller/notes ────────────────────────────────────────────
const uploadSellerNote = asyncHandler(async (req, res) => {
  const { title, subject, classLevel, topic, price, pages } = req.body
  const sellerId = req.user._id

  if (!title || !subject || !classLevel || !topic || !price) {
    throw new ApiError(400, "All fields (title, subject, classLevel, topic, price) are required.")
  }

  let pdfUrl = "", pdfPublicId = "", coverUrl = "", coverPublicId = ""

  // Upload PDF to Cloudinary
  if (req.files?.pdf?.[0]) {
    const result = await uploadOnCloudinary(req.files.pdf[0].buffer, {
      folder: "notespoint/pdfs",
      resource_type: "raw",
      public_id: `note_${sellerId}_${Date.now()}`,
    })
    pdfUrl = result.secure_url
    pdfPublicId = result.public_id
  }

  // Upload cover image to Cloudinary
  if (req.files?.cover?.[0]) {
    const result = await uploadOnCloudinary(req.files.cover[0].buffer, {
      folder: "notespoint/covers",
      resource_type: "image",
      public_id: `cover_${sellerId}_${Date.now()}`,
    })
    coverUrl = result.secure_url
    coverPublicId = result.public_id
  }

  const seller = await User.findById(sellerId).lean()
  const authorName = seller?.name || "Unknown Seller"
  const formattedPrice = price.startsWith("Rs") ? price : `Rs ${price}`

  const sellerNote = await SellerNote.create({
    sellerId,
    title,
    subject,
    classLevel,
    topic,
    price: formattedPrice,
    pages: parseInt(pages) || 1,
    pdfUrl,
    pdfPublicId,
    coverUrl,
    coverPublicId,
  })

  // Add to public marketplace
  const marketNote = await Note.create({
    classLevel,
    subject,
    topic,
    title,
    author: authorName,
    price: formattedPrice,
    rating: 0,
    pages: parseInt(pages) || 1,
    sellerId,
    sellerNoteId: sellerNote._id,
    pdfUrl,
    pdfPublicId,
    coverUrl,
    coverPublicId,
  })

  // Back-link sellerNote → marketNote
  sellerNote.marketNoteId = marketNote._id
  await sellerNote.save().catch(() => {})

  return res
    .status(201)
    .json(new ApiResponse(201, toSellerNote(sellerNote.toObject()), "Note uploaded successfully"))
})

export {
  getOptions,
  getAllNotes,
  getNoteReviews,
  submitReview,
  buyNote,
  verifyPayment,
  getUserPurchases,
  getSellerNotes,
  uploadSellerNote,
}
