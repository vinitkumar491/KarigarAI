import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const artisanSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, required: true },
  role: { type: String, default: 'artisan' },
  language: { type: String, default: 'en' },
  location: { type: String },
  state: { type: String },
  district: { type: String },
  profileImage: { type: String },
  craftType: { type: String },
  category: { type: String },
  experienceYears: { type: Number },
  organization: { type: String }, // Business Name
  clusterLocation: { type: String },
  verificationStatus: { type: String, default: 'pending' },
  totalProductsCount: { type: Number, default: 0 },
  totalSalesValue: { type: Number, default: 0 },
  rating: { type: Number, default: 5.0 },
}, { timestamps: true, collection: 'Artisan' });

artisanSchema.pre('save', async function () {
  if (!this.isModified('password')) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

artisanSchema.methods.comparePassword = async function (candidatePassword: string) {
  return await bcrypt.compare(candidatePassword, this.password);
};

export const Artisan = mongoose.model('Artisan', artisanSchema);
