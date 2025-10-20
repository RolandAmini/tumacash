// src/models/Payment.ts
import mongoose, { Schema, Document } from "mongoose";

export interface IPayment extends Document {
  phone: string;
  amount: number;
  merchantRequestId?: string;
  checkoutRequestId?: string;
  mpesaReceiptNumber?: string;
  resultCode?: number;
  resultDesc?: string;
  status: "pending" | "success" | "failed";
  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>({
  phone: { type: String, required: true },
  amount: { type: Number, required: true },
  merchantRequestId: String,
  checkoutRequestId: String,
  mpesaReceiptNumber: String,
  resultCode: Number,
  resultDesc: String,
  status: { type: String, enum: ["pending", "success", "failed"], default: "pending" },
}, { timestamps: true });

export default mongoose.models.Payment || mongoose.model<IPayment>("Payment", PaymentSchema);
