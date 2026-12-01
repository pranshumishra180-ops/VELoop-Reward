
import mongoose from "mongoose";

import Withdrawal from "../models/withdrawal.model.js";
import Wallet from "../models/wallet.model.js";
import WalletTransaction from "../models/walletTransaction.model.js";
import AdminAuditLog from "../models/adminAuditLog.model.js";

import { createActivityLog } from "./activityLog.controller.js";

// Safely create activity log without affecting the main operation
const logActivitySafely = async (...args) => {
  try {
    await createActivityLog(...args);
  } catch (error) {
    console.error("Activity log failed:", error.message);
  }
};

// 1. Get logged-in user's withdrawals
export const getMyWithdrawals = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      100
    );

    const filter = {
      userId: req.user._id,
    };

    const withdrawals = await Withdrawal.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Withdrawal.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      withdrawals,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch withdrawals",
      error: error.message,
    });
  }
};

// 2. Get logged-in user's withdrawal summary
export const getMyWithdrawalSummary = async (req, res) => {
  try {
    const summary = await Withdrawal.aggregate([
      {
        $match: {
          userId: new mongoose.Types.ObjectId(req.user._id),
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
          totalAmount: { $sum: "$amount" },
        },
      },
    ]);

    const result = {
      pending: { count: 0, totalAmount: 0 },
      approved: { count: 0, totalAmount: 0 },
      rejected: { count: 0, totalAmount: 0 },
      completed: { count: 0, totalAmount: 0 },
    };

    summary.forEach((item) => {
      result[item._id] = {
        count: item.count,
        totalAmount: item.totalAmount,
      };
    });

    return res.status(200).json({
      success: true,
      summary: result,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch withdrawal summary",
      error: error.message,
    });
  }
};

// 3. Admin: Get all withdrawals
export const getAllWithdrawals = async (req, res) => {
  try {
    const page = Math.max(Number(req.query.page) || 1, 1);
    const limit = Math.min(
      Math.max(Number(req.query.limit) || 10, 1),
      100
    );

    const filter = {};

    if (req.query.status) {
      const allowedStatuses = [
        "pending",
        "approved",
        "rejected",
        "completed",
      ];

      if (!allowedStatuses.includes(req.query.status)) {
        return res.status(400).json({
          success: false,
          message: "Invalid withdrawal status",
        });
      }

      filter.status = req.query.status;
    }

    const withdrawals = await Withdrawal.find(filter)
      .populate("userId", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit);

    const total = await Withdrawal.countDocuments(filter);

    return res.status(200).json({
      success: true,
      total,
      page,
      totalPages: Math.ceil(total / limit),
      withdrawals,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Failed to fetch all withdrawals",
      error: error.message,
    });
  }
};

// 4. Admin: Approve or reject withdrawal
export const updateWithdrawalStatus = async (req, res) => {
  const { status, adminNote = "" } = req.body;
  const { withdrawalId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid withdrawal ID",
    });
  }

  if (!["approved", "rejected"].includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Status must be approved or rejected",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let updatedWithdrawal;

    await session.withTransaction(async () => {
      const withdrawal = await Withdrawal.findById(
        withdrawalId
      ).session(session);

      if (!withdrawal) {
        throw new Error("Withdrawal not found");
      }

      if (withdrawal.status !== "pending") {
        throw new Error("Only pending withdrawals can be updated");
      }

      // Refund amount if withdrawal is rejected
      if (status === "rejected") {
        const wallet = await Wallet.findOne({
          userId: withdrawal.userId,
        }).session(session);

        if (!wallet) {
          throw new Error("User wallet not found");
        }

        wallet[withdrawal.assetType] =
          Number(wallet[withdrawal.assetType] || 0) +
          withdrawal.amount;

        await wallet.save({ session });

        await WalletTransaction.create(
          [
            {
              userId: withdrawal.userId,
              walletId: wallet._id,
              transactionType: "credit",
              assetType: withdrawal.assetType,
              amount: withdrawal.amount,
              description: "Withdrawal refund",
              status: "completed",
              referenceId: withdrawal._id,
            },
          ],
          { session }
        );
      }

      withdrawal.status = status;
      withdrawal.adminNote = adminNote;
      withdrawal.processedAt = new Date();

      await withdrawal.save({ session });

      await AdminAuditLog.create(
        [
          {
            adminId: req.user._id,
            targetUserId: withdrawal.userId,
            action:
              status === "approved"
                ? "withdrawal_approved"
                : "withdrawal_rejected",
            assetType: withdrawal.assetType,
            amount: withdrawal.amount,
            description: `Withdrawal ${status}`,
          },
        ],
        { session }
      );

      updatedWithdrawal = withdrawal;
    });

    await logActivitySafely(
      updatedWithdrawal.userId,
      `withdrawal_${status}`,
      `Your withdrawal request has been ${status}`,
      { withdrawalId: updatedWithdrawal._id }
    );

    return res.status(200).json({
      success: true,
      message: `Withdrawal ${status} successfully`,
      withdrawal: updatedWithdrawal,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// 5. Admin: Mark approved withdrawal as completed
export const completeWithdrawal = async (req, res) => {
  const { withdrawalId } = req.params;

  if (!mongoose.Types.ObjectId.isValid(withdrawalId)) {
    return res.status(400).json({
      success: false,
      message: "Invalid withdrawal ID",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let completedWithdrawal;

    await session.withTransaction(async () => {
      const withdrawal = await Withdrawal.findById(
        withdrawalId
      ).session(session);

      if (!withdrawal) {
        throw new Error("Withdrawal not found");
      }

      if (withdrawal.status !== "approved") {
        throw new Error("Only approved withdrawals can be completed");
      }

      withdrawal.status = "completed";
      withdrawal.processedAt = new Date();

      await withdrawal.save({ session });

      await AdminAuditLog.create(
        [
          {
            adminId: req.user._id,
            targetUserId: withdrawal.userId,
            action: "withdrawal_completed",
            assetType: withdrawal.assetType,
            amount: withdrawal.amount,
            description: "Withdrawal marked as completed",
          },
        ],
        { session }
      );

      completedWithdrawal = withdrawal;
    });

    await logActivitySafely(
      completedWithdrawal.userId,
      "withdrawal_completed",
      "Your withdrawal has been marked as completed",
      { withdrawalId: completedWithdrawal._id }
    );

    return res.status(200).json({
      success: true,
      message: "Withdrawal completed successfully",
      withdrawal: completedWithdrawal,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

// 6. User: Create withdrawal request
export const createWithdrawal = async (req, res) => {
  const {
    amount,
    assetType,
    paymentMethod,
    paymentDetails = {},
  } = req.body;

  const numericAmount = Number(amount);

  const allowedAssets = ["VEs", "SVEs", "gems", "tokens"];

  if (
    !Number.isFinite(numericAmount) ||
    numericAmount <= 0 ||
    !assetType ||
    !allowedAssets.includes(assetType) ||
    typeof paymentMethod !== "string" ||
    !paymentMethod.trim()
  ) {
    return res.status(400).json({
      success: false,
      message: "Please provide valid withdrawal details",
    });
  }

  if (
    paymentDetails === null ||
    typeof paymentDetails !== "object" ||
    Array.isArray(paymentDetails)
  ) {
    return res.status(400).json({
      success: false,
      message: "Payment details must be an object",
    });
  }

  let session;

  try {
    session = await mongoose.startSession();

    let newWithdrawal;

    await session.withTransaction(async () => {
      const wallet = await Wallet.findOne({
        userId: req.user._id,
      }).session(session);

      if (!wallet) {
        throw new Error("Wallet not found");
      }

      if (wallet[assetType] < numericAmount) {
        throw new Error("Insufficient wallet balance");
      }

      // Deduct amount from wallet
      wallet[assetType] -= numericAmount;

      await wallet.save({ session });

      const [withdrawal] = await Withdrawal.create(
        [
          {
            userId: req.user._id,
            amount: numericAmount,
            assetType,
            paymentMethod: paymentMethod.trim(),
            paymentDetails,
            status: "pending",
          },
        ],
        { session }
      );

      // Record wallet debit transaction
      await WalletTransaction.create(
        [
          {
            userId: req.user._id,
            walletId: wallet._id,
            transactionType: "debit",
            assetType,
            amount: numericAmount,
            description: "Withdrawal request",
            status: "completed",
            referenceId: withdrawal._id,
          },
        ],
        { session }
      );

      newWithdrawal = withdrawal;
    });

    await logActivitySafely(
      req.user._id,
      "withdrawal_requested",
      "A new withdrawal request has been created",
      { withdrawalId: newWithdrawal._id }
    );

    return res.status(201).json({
      success: true,
      message: "Withdrawal request created successfully",
      withdrawal: newWithdrawal,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
