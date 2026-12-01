
import Wallet from "../models/wallet.model.js";
import WalletTransaction from "../models/walletTransaction.model.js";

// ==========================================
// 1. GET LOGGED-IN USER WALLET
// ==========================================

export const getMyWallet = async (req, res) => {
  try {
    const wallet = await Wallet.findOne({
      userId: req.user._id,
    }).select("VEs SVEs gems tokens XP");

    if (!wallet) {
      return res.status(404).json({
        success: false,
        message: "Wallet not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Wallet fetched successfully",
      wallet: {
        VEs: wallet.VEs,
        SVEs: wallet.SVEs,
        gems: wallet.gems,
        tokens: wallet.tokens,
        XP: wallet.XP,
      },
    });
  } catch (error) {
    console.error("Get Wallet Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ==========================================
// 2. GET LOGGED-IN USER TRANSACTION HISTORY
// ==========================================

export const getMyTransactions = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(
      100,
      Math.max(1, Number(req.query.limit) || 10)
    );

    const skip = (page - 1) * limit;

    const filter = {
      userId: req.user._id,
    };

    const [transactions, totalTransactions] = await Promise.all([
      WalletTransaction.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),

      WalletTransaction.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      message: "Transaction history fetched successfully",
      pagination: {
        totalTransactions,
        currentPage: page,
        totalPages: Math.ceil(totalTransactions / limit),
        limit,
      },
      transactions,
    });
  } catch (error) {
    console.error("Transaction History Error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
}