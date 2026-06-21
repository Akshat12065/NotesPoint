import { Router } from "express"
import {
  getOptions,
  getAllNotes,
  getNoteReviews,
  submitReview,
  buyNote,
  verifyPayment,
  getUserPurchases,
  getSellerNotes,
  uploadSellerNote,
} from "../controllers/note.controller.js"
import { verifyJWT, authorizeRole } from "../middlewares/auth.middleware.js"
import { upload } from "../middlewares/multer.middleware.js"

const router = Router()

// Public routes
router.route("/options").get(getOptions)
router.route("/notes").get(getAllNotes)
router.route("/notes/:id/reviews").get(getNoteReviews)

// Buyer routes (auth required)
router.route("/notes/:id/review").post(
  verifyJWT, authorizeRole("buyer"),
  submitReview
)
router.route("/notes/:id/buy").post(
  verifyJWT, authorizeRole("buyer"),
  buyNote
)
router.route("/payment/verify").post(verifyJWT, verifyPayment)
router.route("/purchases").get(verifyJWT, authorizeRole("buyer"), getUserPurchases)

// Seller routes (auth required)
router.route("/seller/notes").get(
  verifyJWT, authorizeRole("seller"),
  getSellerNotes
)
router.route("/seller/notes").post(
  verifyJWT, authorizeRole("seller"),
  upload.fields([
    { name: "pdf", maxCount: 1 },
    { name: "cover", maxCount: 1 },
  ]),
  uploadSellerNote
)

export default router
