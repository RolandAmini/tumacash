"use client";


import { useState } from "react";
import { CreditCard, Smartphone, CheckCircle, XCircle, Loader2, Shield, Zap } from "lucide-react";

export default function Home() {
  const [phone, setPhone] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  const formatPhoneNumber = (value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (cleaned.startsWith("254")) return cleaned;
    if (cleaned.startsWith("0")) return "254" + cleaned.slice(1);
    if (cleaned.length > 0) return "254" + cleaned;
    return cleaned;
  };

  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatPhoneNumber(e.target.value);
    setPhone(formatted);
  };

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    
    if (!phone || !amount) {
      setStatus("error");
      setMessage("Veuillez remplir tous les champs");
      return;
    }

    if (phone.length !== 12 || !phone.startsWith("254")) {
      setStatus("error");
      setMessage("Format du numéro invalide. Utilisez 254XXXXXXXXX");
      return;
    }

    const numAmount = Number(amount);
    if (numAmount <= 0) {
      setStatus("error");
      setMessage("Le montant doit être supérieur à 0");
      return;
    }

    setLoading(true);
    setStatus("idle");
    setMessage("");

    try {
      const res = await fetch("/api/pay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, amount: numAmount }),
      });
      
      const data = await res.json();
      
      if (!res.ok) {
        throw new Error(data?.error || data?.details || "Erreur lors du paiement");
      }

      setStatus("success");
      setMessage("STK Push envoyé ! Vérifiez votre téléphone et entrez votre code PIN M-Pesa.");
      setPhone("");
      setAmount("");
    } catch (err: any) {
      setStatus("error");
      setMessage(err.message || "Une erreur s'est produite");
    } finally {
      setLoading(false);
    }
  }

  const quickAmounts = [100, 500, 1000, 5000];

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50">
      <header className="bg-white border-b border-green-100 shadow-sm">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg flex items-center justify-center">
              <CreditCard className="text-white" size={20} />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent">
              TumaCash
            </h1>
          </div>
          <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 px-3 py-1.5 rounded-full">
            <Shield size={16} />
            <span className="font-medium">Sandbox Mode</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-12">
        <div className="grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-6">
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-3">
                Paiement M-Pesa Simplifié
              </h2>
              <p className="text-gray-600 text-lg">
                Payez rapidement et en toute sécurité avec M-Pesa. Recevez un STK Push directement sur votre téléphone.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-green-100">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Smartphone className="text-green-600" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">STK Push Instantané</h3>
                  <p className="text-sm text-gray-600">
                    Recevez la demande de paiement directement sur votre téléphone
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-green-100">
                <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Shield className="text-emerald-600" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Sécurisé</h3>
                  <p className="text-sm text-gray-600">
                    Vos transactions sont protégées par le système M-Pesa de Safaricom
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4 p-4 bg-white rounded-xl border border-green-100">
                <div className="w-10 h-10 bg-teal-100 rounded-lg flex items-center justify-center flex-shrink-0">
                  <Zap className="text-teal-600" size={20} />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">Rapide</h3>
                  <p className="text-sm text-gray-600">
                    Traitement en temps réel, confirmation instantanée
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-xl border border-green-100 overflow-hidden">
            <div className="bg-gradient-to-r from-green-500 to-emerald-600 px-6 py-8 text-white">
              <h3 className="text-2xl font-bold mb-2">Effectuer un paiement</h3>
              <p className="text-green-50">Entrez vos informations de paiement</p>
            </div>

            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Numéro de téléphone M-Pesa
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <Smartphone size={20} />
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={handlePhoneChange}
                    placeholder="254712345678"
                    className="w-full pl-11 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                    disabled={loading}
                  />
                </div>
                <p className="text-xs text-gray-500 mt-1">
                  Format: 254XXXXXXXXX (sans espaces)
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Montant (KES)
                </label>
                <div className="relative">
                  <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-semibold">
                    KSh
                  </div>
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="100"
                    min="1"
                    className="w-full pl-14 pr-4 py-3 border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-2 focus:ring-green-200 outline-none transition-all"
                    disabled={loading}
                  />
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-600 mb-2">Montants rapides:</p>
                <div className="grid grid-cols-4 gap-2">
                  {quickAmounts.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setAmount(amt.toString())}
                      className="px-3 py-2 bg-gray-100 hover:bg-green-50 text-gray-700 hover:text-green-600 rounded-lg text-sm font-medium transition-colors"
                      disabled={loading}
                    >
                      {amt}
                    </button>
                  ))}
                </div>
              </div>

              {message && (
                <div
                  className={`flex items-start gap-3 p-4 rounded-xl ${
                    status === "success"
                      ? "bg-green-50 border border-green-200"
                      : "bg-red-50 border border-red-200"
                  }`}
                >
                  {status === "success" ? (
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-0.5" size={20} />
                  ) : (
                    <XCircle className="text-red-600 flex-shrink-0 mt-0.5" size={20} />
                  )}
                  <p
                    className={`text-sm ${
                      status === "success" ? "text-green-800" : "text-red-800"
                    }`}
                  >
                    {message}
                  </p>
                </div>
              )}

              <button
                type="button"
                onClick={handlePay}
                disabled={loading}
                className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Envoi en cours...</span>
                  </>
                ) : (
                  <>
                    <CreditCard size={20} />
                    <span>Payer maintenant</span>
                  </>
                )}
              </button>

              <p className="text-xs text-center text-gray-500">
                En cliquant sur "Payer maintenant", vous acceptez de recevoir un STK Push sur votre téléphone.
              </p>
            </div>
          </div>
        </div>

       
      </main>
    </div>
  );
}