import mongoose from "mongoose";
const { Schema } = mongoose;

const ProposalItemSchema = new Schema({
  rfpItemId: Schema.Types.ObjectId, // Links to RFP item
  name: String,
  quantity: Number,
  unitPrice: Number,
  totalPrice: Number,
}, { _id: false });

const ProposalSchema = new Schema({
  rfpId: { type: Schema.Types.ObjectId, ref: "Rfp", required: true },
  vendorId: { type: Schema.Types.ObjectId, ref: "vendors", required: true },

  // Raw vendor response
  rawResponse: String, // The messy email they sent

  // AI-extracted structured data
  items: [ProposalItemSchema],
  totalPrice: Number,
  deliveryDays: Number,
  paymentTerms: String,
  warrantyMonths: Number,

  // AI analysis for comparison
  aiScore: { type: Number, min: 0, max: 100 }, // 0-100 rating
  pros: [String], // AI-generated pros
  cons: [String], // AI-generated cons
  recommendation: String, // AI summary: why choose/avoid this vendor

  // Background processing status
  processingStatus: {
    type: String,
    enum: ["received", "processing", "analyzed"],
    default: "received"
  },

}, { timestamps: true });

// One proposal per vendor per RFP
ProposalSchema.index({ rfpId: 1, vendorId: 1 }, { unique: true });

export default mongoose.model("Proposal", ProposalSchema);

