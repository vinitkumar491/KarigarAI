import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const buyerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  role: { type: String, default: 'buyer' },
  language: { type: String, default: 'en' },
  location: { type: String }, // Address
  state: { type: String },
  district: { type: String },
  profileImage: { type: String },
  organization: { type: String }, // Business Name
  businessType: { type: String },
  totalOrdersPlaced: { type: Number, default: 0 },
  totalPurchaseValue: { type: Number, default: 0 },
}, { timestamps: true, collection: 'Buyer' });

buyerSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

buyerSchema.methods.comparePassword = async function (candidatePassword: string) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const Buyer = mongoose.model('Buyer', buyerSchema);
