
import mongoose from "mongoose";

const userAchievementSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    achievementId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Achievement",
      required: true,
    },

    earnedAt: {
      type: Date,
      default: Date.now,
    },

    isClaimed: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

// One user cannot earn the same achievement twice
userAchievementSchema.index(
  { userId: 1, achievementId: 1 },
  { unique: true }
);

const UserAchievement =
  mongoose.models.UserAchievement ||
  mongoose.model("UserAchievement", userAchievementSchema);

export default UserAchievement;
