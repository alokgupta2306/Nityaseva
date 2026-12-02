import mongoose from "mongoose";

const ratingSchema = new mongoose.Schema(
  {
    engagement: { type: mongoose.Schema.Types.ObjectId, ref: "Engagement", required: true },
    family: { type: mongoose.Schema.Types.ObjectId, ref: "FamilyProfile", required: true },
    helper: { type: mongoose.Schema.Types.ObjectId, ref: "HelperProfile", required: true },
    stars: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, trim: true, maxlength: 500 },
    hidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

ratingSchema.index({ engagement: 1, family: 1 }, { unique: true });

export default mongoose.model("Rating", ratingSchema);