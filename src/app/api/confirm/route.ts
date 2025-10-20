// src/app/api/confirm/route.ts
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Payment from "@/models/Payment";

export async function POST(request: Request) {
  try {
    const body = await request.json(); // Safaricom envoie le JSON complet

    // Exemple structure: body.Body.stkCallback
    const stkCallback = body?.Body?.stkCallback;
    if (!stkCallback) {
      console.warn("Callback without stkCallback", body);
      return NextResponse.json({ status: "ignored" });
    }

    const checkoutRequestId = stkCallback.CheckoutRequestID;
    const merchantRequestId = stkCallback.MerchantRequestID;
    const resultCode = stkCallback.ResultCode;
    const resultDesc = stkCallback.ResultDesc;

    await connectDB();

    // trouve le paiement par checkoutRequestId
    const payment = await Payment.findOne({ checkoutRequestId });
    if (!payment) {
      // si pas trouvé, cherche avec merchantRequestId
      await Payment.findOneAndUpdate({ merchantRequestId }, {
        resultCode,
        resultDesc,
        status: resultCode === 0 ? "success" : "failed",
      });
    } else {
      // si success, on peut aussi extraire le ReceiptNumber depuis CallbackMetadata
      let receipt = "";
      try {
        const metadata = stkCallback.CallbackMetadata?.Item || [];
        const receiptItem = metadata.find((i: any) => i.Name === "MpesaReceiptNumber");
        if (receiptItem) receipt = receiptItem.Value;
      } catch (e) { /* ignore */ }

      payment.mpesaReceiptNumber = receipt || payment.mpesaReceiptNumber;
      payment.resultCode = resultCode;
      payment.resultDesc = resultDesc;
      payment.status = resultCode === 0 ? "success" : "failed";
      await payment.save();
    }

    // IMPORTANT: renvoyer 200 rapidement
    return NextResponse.json({ message: "Callback processed" });
  } catch (err: any) {
    console.error("Callback error:", err);
    return NextResponse.json({ error: "Callback processing error" }, { status: 500 });
  }
}
