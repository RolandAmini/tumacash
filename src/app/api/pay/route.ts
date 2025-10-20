// src/app/api/pay/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Payment from "@/models/Payment";
import { sendSTKPush } from "@/lib/mpesa";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { phone, amount } = body;

    // Validation
    if (!phone || !amount) {
      return NextResponse.json(
        { error: "Phone and amount are required" },
        { status: 400 }
      );
    }

    // Validate amount is a positive number
    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return NextResponse.json(
        { error: "Amount must be a positive number" },
        { status: 400 }
      );
    }

    // Connect to database
    await connectDB();

    // Create pending payment record
    const payment = await Payment.create({
      phone,
      amount: numAmount,
      status: "pending",
    });

    console.log("Payment record created:", payment._id);

    // Initiate M-Pesa STK Push
    const mpesaRes = await sendSTKPush(phone, numAmount);

    console.log("M-Pesa Response:", mpesaRes);

    // Update payment with M-Pesa details
    if (mpesaRes.MerchantRequestID && mpesaRes.CheckoutRequestID) {
      await Payment.findByIdAndUpdate(payment._id, {
        merchantRequestId: mpesaRes.MerchantRequestID,
        checkoutRequestId: mpesaRes.CheckoutRequestID,
      });
    }

    // Check if the request was successful
    if (mpesaRes.ResponseCode === "0") {
      return NextResponse.json({
        success: true,
        message: "STK Push sent successfully. Please check your phone.",
        data: {
          paymentId: payment._id,
          merchantRequestId: mpesaRes.MerchantRequestID,
          checkoutRequestId: mpesaRes.CheckoutRequestID,
        },
      });
    } else {
      // Update payment status to failed
      await Payment.findByIdAndUpdate(payment._id, {
        status: "failed",
      });

      return NextResponse.json(
        {
          error: mpesaRes.ResponseDescription || "Failed to initiate payment",
          code: mpesaRes.ResponseCode,
        },
        { status: 400 }
      );
    }
  } catch (err: any) {
    console.error("PAY ERROR:", {
      message: err.message,
      response: err.response?.data,
      stack: err.stack,
    });

    return NextResponse.json(
      {
        error: err.response?.data?.errorMessage || "Failed to initiate STK Push",
        details: err.response?.data || err.message,
      },
      { status: 500 }
    );
  }
}