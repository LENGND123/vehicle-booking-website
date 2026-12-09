import { createHmac, timingSafeEqual } from "crypto";
import { HttpError } from "@/lib/api";

type RazorpayOrder = {
  id: string;
  amount: number;
  currency: string;
};

type RazorpayPayment = {
  id: string;
  order_id: string;
  amount: number;
  currency: string;
  status: string;
};

function credentials() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  if (!keyId || !keySecret) {
    throw new HttpError(503, "Online payments are not configured. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET.");
  }
  return { keyId, keySecret };
}

async function razorpayRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const { keyId, keySecret } = credentials();
  let response: Response;
  try {
    response = await fetch(`https://api.razorpay.com/v1${path}`, {
      ...init,
      headers: {
        Authorization: `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`,
        "Content-Type": "application/json",
        ...init?.headers,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
  } catch {
    throw new HttpError(502, "Could not connect to Razorpay. Please try again.");
  }

  let data: T & { error?: { description?: string } };
  try {
    data = (await response.json()) as T & { error?: { description?: string } };
  } catch {
    throw new HttpError(502, "Razorpay returned an invalid response.");
  }
  if (!response.ok) {
    console.error("[payments] Razorpay API request failed", response.status, data.error?.description);
    throw new HttpError(502, "Razorpay could not process this payment request.");
  }
  return data;
}

export function razorpayKeyId() {
  return credentials().keyId;
}

export function createRazorpayOrder(amount: number, receipt: string) {
  return razorpayRequest<RazorpayOrder>("/orders", {
    method: "POST",
    body: JSON.stringify({ amount, currency: "INR", receipt }),
  });
}

export function getRazorpayPayment(paymentId: string) {
  return razorpayRequest<RazorpayPayment>(`/payments/${encodeURIComponent(paymentId)}`);
}

export function verifyRazorpaySignature(orderId: string, paymentId: string, signature: string) {
  const { keySecret } = credentials();
  if (!/^[\da-f]{64}$/i.test(signature)) return false;
  const expected = createHmac("sha256", keySecret).update(`${orderId}|${paymentId}`).digest();
  const received = Buffer.from(signature, "hex");
  return expected.length === received.length && timingSafeEqual(expected, received);
}
