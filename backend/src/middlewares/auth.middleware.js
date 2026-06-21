import jwt from "jsonwebtoken"
import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { asyncHandler } from "../utils/asyncHandler.js"

export const verifyJWT = asyncHandler(async (req, _, next) => {
  const token = req.cookies?.accessToken

  if (!token) {
    throw new ApiError(401, "Unauthorized request")
  }

  let decodedToken
  try {
    decodedToken = jwt.verify(token, process.env.JWT_SECRET)
  } catch (err) {
    if (err.name === "TokenExpiredError") {
      throw new ApiError(401, "Session expired. Please sign in again.")
    }
    throw new ApiError(401, "Invalid or expired token.")
  }

  const user = await User.findById(decodedToken._id).select("-password")
  if (!user) {
    throw new ApiError(401, "Invalid access token — user not found.")
  }

  req.user = user
  next()
})

export const authorizeRole = (role) =>
  asyncHandler(async (req, _, next) => {
    if (!req.user) throw new ApiError(401, "Unauthorized request")
    if (req.user.role !== role) throw new ApiError(403, "Access denied.")
    next()
  })
