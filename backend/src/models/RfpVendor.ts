import mongoose from "mongoose";
const { Schema } = mongoose;

const RfpVendorSchema = new Schema({
  rfpId: { type: Schema.Types.ObjectId, ref: "Rfp", required: true },
  vendorId: { type: Schema.Types.ObjectId, ref: "vendors", required: true },

  // Did they respond?
  hasResponded: { type: Boolean, default: false },

  // When we sent and when they replied
  sentAt: Date,
  respondedAt: Date,

}, { timestamps: true });

// One entry per RFP-Vendor pair
RfpVendorSchema.index({ rfpId: 1, vendorId: 1 }, { unique: true });

export default mongoose.model("RfpVendor", RfpVendorSchema);

