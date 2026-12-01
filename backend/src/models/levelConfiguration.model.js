
import mongoose from "mongoose";

const levelConfigurationSchema = new mongoose.Schema(
  {
    level: {
      type: Number,
      required: true,
      unique: true,
      min: 1,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    requiredXP: {
      type: Number,
      required: true,
      min: 0,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const LevelConfiguration =
  mongoose.models.LevelConfiguration ||
  mongoose.model("LevelConfiguration", levelConfigurationSchema);

export default LevelConfiguration;
