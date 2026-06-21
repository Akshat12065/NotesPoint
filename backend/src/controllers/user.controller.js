import { User } from "../models/user.model.js"
import { ApiError } from "../utils/ApiError.js"
import { ApiResponse } from "../utils/ApiResponse.js"
import { asyncHandler } from "../utils/asyncHandler.js"

const cookieOptions = () => {
  const isProd = process.env.NODE_ENV === "production"
  return {
    httpOnly: true,
    secure: isProd,      // false on localhost, true in prod
    sameSite: "lax",     // you also removed this — don't
  }
}

const registerUser = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body

  if (!email || !password || !role) {
    throw new ApiError(400, "Email, password, and role are required.")
  }
  if (password.length < 6) {
    throw new ApiError(400, "Password must be at least 6 characters.")
  }

  const existingUser = await User.findOne({ email: email.toLowerCase(), role })
  if (existingUser) {
    throw new ApiError(409, "An account already exists for this email and role.")
  }

  const name = email.split("@")[0] || "NotesPoint User"
  const user = await User.create({ name, email, password, role })

  const accessToken = user.generateAccessToken()

  res.cookie("accessToken", accessToken, cookieOptions())

  return res.status(201).json(
    new ApiResponse(201, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    }, "User registered successfully")
  )
})

const loginUser = asyncHandler(async (req, res) => {
  const { email, password, role } = req.body

  if (!email || !password || !role) {
    throw new ApiError(400, "Email, password, and role are required.")
  }

  const user = await User.findOne({ email: email.toLowerCase(), role })
  if (!user) {
    throw new ApiError(
      401,
      "No account found. Try buyer@notespoint.com / Buyer@Notes2026 or seller@notespoint.com / Seller@Notes2026."
    )
  }

  const isPasswordValid = await user.isPasswordCorrect(password)
  if (!isPasswordValid) {
    throw new ApiError(401, "Incorrect password.")
  }

  const accessToken = user.generateAccessToken()

  res.cookie("accessToken", accessToken, cookieOptions())

  return res.json(
    new ApiResponse(200, {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    }, "User logged in successfully")
  )
})

const logoutUser = asyncHandler(async (req, res) => {
  res.clearCookie("accessToken", { ...cookieOptions(), path: "/" })
  return res.json(new ApiResponse(200, null, "User logged out successfully"))
})

const getCurrentUser = asyncHandler(async (req, res) => {
  return res.json(
    new ApiResponse(200, {
      id: req.user._id,
      name: req.user.name,
      email: req.user.email,
      role: req.user.role,
    }, "Current user fetched successfully")
  )
})

export { registerUser, loginUser, logoutUser, getCurrentUser }
