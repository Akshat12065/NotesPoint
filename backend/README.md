# NotesPoint Backend

Built following the **chai-aur-code** / Hitesh Choudhary GitHub backend course conventions.

## Project Structure

```
backend/
├── src/
│   ├── index.js              ← Entry point (connectDB → app.listen)
│   ├── app.js                ← Express app, CORS, middlewares, routes
│   ├── seed.js               ← Demo data seeder
│   ├── db/
│   │   └── index.js          ← connectDB()
│   ├── models/
│   │   ├── user.model.js
│   │   ├── note.model.js
│   │   ├── sellerNote.model.js
│   │   ├── purchase.model.js
│   │   └── review.model.js
│   ├── controllers/
│   │   ├── user.controller.js   ← register, login, logout, getCurrentUser
│   │   └── note.controller.js   ← notes, reviews, purchases, seller upload, payments
│   ├── routes/
│   │   ├── user.routes.js
│   │   └── note.routes.js
│   ├── middlewares/
│   │   ├── auth.middleware.js   ← verifyJWT, authorizeRole
│   │   └── multer.middleware.js ← memory-storage upload
│   └── utils/
│       ├── ApiError.js          ← Custom error class
│       ├── ApiResponse.js       ← Standardised response class
│       ├── asyncHandler.js      ← Promise wrapper for async controllers
│       └── cloudinary.js        ← uploadOnCloudinary(buffer, opts)
├── .env                         ← your secrets (gitignored)
├── .env.example
└── package.json
```

## API Routes

All routes are prefixed with `/api/v1`

### Auth
| Method | Route              | Description       |
|--------|--------------------|-------------------|
| POST   | /auth/register     | Register user     |
| POST   | /auth/login        | Login             |
| POST   | /auth/logout       | Logout            |
| GET    | /auth/me           | Get current user  |

### Marketplace
| Method | Route                  | Auth        | Description           |
|--------|------------------------|-------------|-----------------------|
| GET    | /options               | —           | Class/subject options |
| GET    | /notes                 | —           | Browse notes          |
| GET    | /notes/:id/reviews     | —           | Get reviews           |
| POST   | /notes/:id/review      | buyer       | Submit review         |
| POST   | /notes/:id/buy         | buyer       | Create order          |
| POST   | /payment/verify        | auth        | Verify Razorpay       |
| GET    | /purchases             | buyer       | Buyer's purchases     |

### Seller
| Method | Route          | Auth   | Description        |
|--------|----------------|--------|--------------------|
| GET    | /seller/notes  | seller | Get seller notes   |
| POST   | /seller/notes  | seller | Upload note        |

## Setup

```bash
npm install
cp .env.example .env   # fill in your secrets
npm run dev
```
