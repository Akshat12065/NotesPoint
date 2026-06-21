import { Note } from "./models/note.model.js"
import { User } from "./models/user.model.js"

export const seedDatabase = async () => {
  // ── Seed marketplace notes ──────────────────────────────────────────────
  const noteCount = await Note.countDocuments()
  if (noteCount === 0) {
    await Note.insertMany([
      { classLevel: "12", subject: "Physics", topic: "Electrostatics", title: "Electrostatics Board Revision Notes", author: "Aarav Sharma", price: "Rs 149", rating: 4.9, pages: 42 },
      { classLevel: "10", subject: "Mathematics", topic: "Quadratic Equations", title: "Quadratic Equations Formula Pack", author: "Meera Kapoor", price: "Rs 99", rating: 4.8, pages: 31 },
      { classLevel: "11", subject: "Accountancy", topic: "Journal Entries", title: "Journal Entries Practice Workbook", author: "Ritika Jain", price: "Rs 129", rating: 4.7, pages: 55 },
      { classLevel: "9", subject: "Biology", topic: "Cell Structure", title: "Cell Structure Visual Notes", author: "Dev Nair", price: "Rs 89", rating: 4.6, pages: 28 },
      { classLevel: "12", subject: "Chemistry", topic: "Chemical Bonding", title: "Chemical Bonding Complete Notes", author: "Priya Singh", price: "Rs 139", rating: 4.8, pages: 38 },
      { classLevel: "10", subject: "Science", topic: "Light Reflection", title: "Light Reflection and Refraction", author: "Rahul Verma", price: "Rs 119", rating: 4.7, pages: 34 },
      { classLevel: "11", subject: "Mathematics", topic: "Limits and Derivatives", title: "Calculus Limits & Derivatives Notes", author: "Anika Patel", price: "Rs 159", rating: 4.9, pages: 48 },
      { classLevel: "8", subject: "Mathematics", topic: "Linear Equations", title: "Linear Equations Complete Notes", author: "Sanjay Kumar", price: "Rs 79", rating: 4.5, pages: 22 },
      { classLevel: "12", subject: "Biology", topic: "Genetics", title: "Genetics and Heredity Master Notes", author: "Neha Gupta", price: "Rs 169", rating: 4.9, pages: 61 },
      { classLevel: "9", subject: "Chemistry Basics", topic: "Atoms and Molecules", title: "Atoms and Molecules Simplified", author: "Vikram Joshi", price: "Rs 95", rating: 4.6, pages: 29 },
      { classLevel: "11", subject: "Physics", topic: "Kinematics", title: "Kinematics Full Chapter Notes", author: "Riya Shah", price: "Rs 145", rating: 4.8, pages: 44 },
      { classLevel: "10", subject: "History", topic: "Nationalism in India", title: "Nationalism in India Revision Notes", author: "Amit Sharma", price: "Rs 85", rating: 4.5, pages: 26 },
    ])
    console.log("✅  Seeded marketplace notes")
  }

  // ── Seed seller account ─────────────────────────────────────────────────
  const sellerExists = await User.findOne({ email: "seller@notespoint.com", role: "seller" })
  if (!sellerExists) {
    await User.create({ name: "Demo Seller", email: "seller@notespoint.com", password: "Seller@Notes2026", role: "seller" })
    console.log("✅  Seeded seller: seller@notespoint.com / Seller@Notes2026")
  } else {
    sellerExists.password = "Seller@Notes2026"
    await sellerExists.save()
    console.log("✅  Updated demo seller password")
  }

  // ── Seed buyer account ──────────────────────────────────────────────────
  const buyerExists = await User.findOne({ email: "buyer@notespoint.com", role: "buyer" })
  if (!buyerExists) {
    await User.create({ name: "Demo Buyer", email: "buyer@notespoint.com", password: "Buyer@Notes2026", role: "buyer" })
    console.log("✅  Seeded buyer: buyer@notespoint.com / Buyer@Notes2026")
  } else {
    buyerExists.password = "Buyer@Notes2026"
    await buyerExists.save()
    console.log("✅  Updated demo buyer password")
  }
}
