
import express from "express";

import {
  getMyWallet,
  getMyTransactions,
} from "../controllers/wallet.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Get logged-in user's wallet
router.get("/me", protect, getMyWallet);

// Get logged-in user's transaction history
router.get("/transactions", protect, getMyTransactions);

export default router;
