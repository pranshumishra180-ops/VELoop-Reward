import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const walletId = new mongoose.Types.ObjectId(
  "6aed7b3eb541df425cc151bb"
);

const userId = new mongoose.Types.ObjectId(
  "6aed7aa9a7114935603b6236"
);

const fixWalletUserId = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("MongoDB Connected");

    const wallets = mongoose.connection.collection("wallets");

    const existingWallet = await wallets.findOne({
      _id: walletId,
    });

    if (!existingWallet) {
      throw new Error("Wallet document not found");
    }

    console.log(
      "Old UserId Type:",
      existingWallet.userId?.constructor?.name
    );

    const result = await wallets.updateOne(
      { _id: walletId },
      { $set: { userId: userId } }
    );

    const updatedWallet = await wallets.findOne({
      _id: walletId,
    });

    console.log("Matched Documents:", result.matchedCount);
    console.log("Modified Documents:", result.modifiedCount);
    console.log(
      "New UserId:",
      updatedWallet.userId.toHexString()
    );
    console.log(
      "New UserId Type:",
      updatedWallet.userId.constructor.name
    );

    console.log("Wallet UserId Fixed Successfully!");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

fixWalletUserId();