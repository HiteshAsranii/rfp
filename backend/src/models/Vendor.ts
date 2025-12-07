import mongoose from "mongoose";
const { Schema } = mongoose;

const VendorSchema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  contactName: String,
  phone: String,
}, { timestamps: true });

export default mongoose.model("vendors", VendorSchema);

