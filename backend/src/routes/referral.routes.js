
import express from "express";

import {
  getMyReferrals,
  getMyReferralSummary,
} from "../controllers/referral.controller.js";

import { protect } from "../middleware/auth.middleware.js";

const router = express.Router();

// Get logged-in user's referrals
router.get("/me", protect, getMyReferrals);

// Get referral summary
router.get("/summary", protect, getMyReferralSummary);

export default router;