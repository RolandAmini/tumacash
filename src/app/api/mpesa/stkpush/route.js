import axios from "axios";

export async function POST(req) {
  try {
    const { phone, amount } = await req.json();

    // Format phone number to 254XXXXXXXXX
    let formattedPhone = phone.replace(/[\s\-+]/g, "");
    if (formattedPhone.startsWith("0")) {
      formattedPhone = "254" + formattedPhone.substring(1);
    }
    if (!formattedPhone.startsWith("254")) {
      formattedPhone = "254" + formattedPhone;
    }

    // Ensure amount is a number
    const numAmount = Math.round(Number(amount));

    // Authentication
    const auth = Buffer.from(
      `${process.env.MPESA_CONSUMER_KEY}:${process.env.MPESA_CONSUMER_SECRET}`
    ).toString("base64");

    // Get access_token
    const tokenRes = await axios.get(
      "https://sandbox.safaricom.co.ke/oauth/v1/generate?grant_type=client_credentials",
      {
        headers: {
          Authorization: `Basic ${auth}`,
        },
      }
    );

    const access_token = tokenRes.data.access_token;

    // Create timestamp (YYYYMMDDHHmmss) - use local time
    const date = new Date();
    const timestamp = 
      date.getFullYear() +
      String(date.getMonth() + 1).padStart(2, "0") +
      String(date.getDate()).padStart(2, "0") +
      String(date.getHours()).padStart(2, "0") +
      String(date.getMinutes()).padStart(2, "0") +
      String(date.getSeconds()).padStart(2, "0");

    // Encode password
    const password = Buffer.from(
      `${process.env.MPESA_SHORTCODE}${process.env.MPESA_PASSKEY}${timestamp}`
    ).toString("base64");

    console.log("STK Push Request:", {
      phone: formattedPhone,
      amount: numAmount,
      timestamp,
      shortcode: process.env.MPESA_SHORTCODE,
    });

    // STK Push request
    const stkRes = await axios.post(
      "https://sandbox.safaricom.co.ke/mpesa/stkpush/v1/processrequest",
      {
        BusinessShortCode: process.env.MPESA_SHORTCODE,
        Password: password,
        Timestamp: timestamp,
        TransactionType: "CustomerPayBillOnline",
        Amount: numAmount,
        PartyA: formattedPhone,
        PartyB: process.env.MPESA_SHORTCODE,
        PhoneNumber: formattedPhone,
        CallBackURL: process.env.MPESA_CALLBACK_URL,
        AccountReference: "Tumacash",
        TransactionDesc: "Payment for Tumacash Service",
      },
      {
        headers: {
          Authorization: `Bearer ${access_token}`,
        },
      }
    );

    return Response.json({ success: true, data: stkRes.data });
  } catch (error) {
    console.error("❌ STK Error:", error.response?.data || error.message);
    return Response.json(
      { 
        success: false, 
        error: error.response?.data || error.message 
      }, 
      { status: 500 }
    );
  }
}