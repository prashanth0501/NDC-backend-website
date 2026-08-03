const mongoose = require("mongoose");

const applyNowFormSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    email: { type: String, required: true },
    course: { type: String, required: true },
    isRead: { type: Boolean, default: false },
  },
  { timestamps: true }
);
applyNowFormSchema.index({ createdAt: -1 });
applyNowFormSchema.index({ isRead: 1 });

module.exports = mongoose.model("ApplyNowSubmission", applyNowFormSchema);
