"use client";

import { useState } from "react";
import { api, rupees } from "@/lib/client";

type PaymentStatus = "unpaid" | "pending" | "paid";
type CheckoutSuccess = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};
type CheckoutOptions = {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  theme: { color: string };
  handler: (response: CheckoutSuccess) => void;
  modal: { ondismiss: () => void };
};
type CheckoutInstance = {
  open: () => void;
  on: (event: "payment.failed", callback: (response: { error: { description: string } }) => void) => void;
};

declare global {
  interface Window {
    Razorpay?: new (options: CheckoutOptions) => CheckoutInstance;
  }
}

type Props = {
  bookingId: string;
  fare: number;
  status: PaymentStatus;
  onStatusChange: (status: PaymentStatus) => void;
};

function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Could not load Razorpay Checkout. Check your internet connection and try again."));
    document.body.appendChild(script);
  });
}

export default function PayRideButton({ bookingId, fare, status, onStatusChange }: Props) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [verificationPayload, setVerificationPayload] = useState<CheckoutSuccess | null>(null);

  async function checkPayment(payload?: CheckoutSuccess) {
    setBusy(true);
    setError("");
    if (payload) setVerificationPayload(payload);
    try {
      const result = await api<{ paymentStatus: PaymentStatus }>("/api/payments/verify", {
        body: { bookingId, ...payload },
      });
      onStatusChange(result.paymentStatus);
      setVerificationPayload(null);
      if (result.paymentStatus === "pending") {
        setError("Payment is awaiting confirmation. Check again in a moment.");
      }
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function pay() {
    setBusy(true);
    setError("");
    try {
      const { keyId, order } = await api<{
        keyId: string;
        order: { id: string; amount: number; currency: string };
      }>("/api/payments/order", { body: { bookingId } });
      await loadCheckout();
      if (!window.Razorpay) throw new Error("Razorpay Checkout did not initialize. Please try again.");

      const checkout = new window.Razorpay({
        key: keyId,
        amount: order.amount,
        currency: order.currency,
        name: "RYDEX",
        description: `Ride payment · ${rupees(fare)}`,
        order_id: order.id,
        theme: { color: "#111311" },
        handler: (response) => void checkPayment(response),
        modal: { ondismiss: () => setBusy(false) },
      });
      checkout.on("payment.failed", (response) => {
        setError(response.error.description || "Payment failed. Please try again.");
        setBusy(false);
      });
      checkout.open();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  if (status === "paid") {
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
        <p className="font-bold text-green-900">Payment complete</p>
        <p className="mt-1 text-sm text-green-800">{rupees(fare)} paid securely through Razorpay.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-bold">{status === "pending" ? "Payment confirmation pending" : "Pay online"}</p>
          <p className="mt-1 text-sm text-gray-500">
            {status === "pending" ? "If your payment was authorized, check its status below." : "Secure checkout powered by Razorpay."}
          </p>
        </div>
        <span className="shrink-0 text-lg font-bold">{rupees(fare)}</span>
      </div>
      {error && <p role="alert" className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      {verificationPayload && (
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <button className="font-semibold underline" disabled={busy} onClick={() => void checkPayment(verificationPayload)}>
            Retry payment verification
          </button>
          <button className="text-gray-500 underline" disabled={busy} onClick={() => setVerificationPayload(null)}>
            Dismiss and try again
          </button>
        </div>
      )}
      <button
        className="btn-primary w-full rounded-full py-3"
        disabled={busy}
        onClick={() => (status === "pending" ? void checkPayment() : void pay())}
      >
        {busy ? "Please wait…" : status === "pending" ? "Check payment status" : `Pay ${rupees(fare)} online`}
      </button>
    </div>
  );
}
