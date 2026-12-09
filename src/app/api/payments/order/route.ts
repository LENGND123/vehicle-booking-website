import { isValidObjectId } from "mongoose";
import { HttpError, handler, ok, requireSession } from "@/lib/api";
import { Booking } from "@/models/Booking";
import { createRazorpayOrder, razorpayKeyId } from "@/lib/razorpay";

export const POST = handler(async (req) => {
  const session = await requireSession("user");
  const { bookingId } = await req.json();
  if (typeof bookingId !== "string" || !isValidObjectId(bookingId)) {
    throw new HttpError(400, "A valid ride is required.");
  }

  const booking = await Booking.findOne({ _id: bookingId, user: session.id });
  if (!booking) throw new HttpError(404, "Ride not found.");
  if (booking.status !== "completed") throw new HttpError(400, "Payment is available after your ride is completed.");
  if (booking.paymentStatus === "paid") throw new HttpError(409, "This ride has already been paid.");

  const amount = Math.round(booking.fare * 100);
  if (!Number.isSafeInteger(amount) || amount <= 0) throw new HttpError(400, "This ride has an invalid fare.");

  if (booking.paymentOrderId) {
    return ok({
      keyId: razorpayKeyId(),
      order: { id: booking.paymentOrderId, amount, currency: "INR" },
    });
  }

  const order = await createRazorpayOrder(amount, `ride_${booking.id}`);
  if (!order.id || order.amount !== amount || order.currency !== "INR") {
    throw new HttpError(502, "Razorpay returned an unexpected order.");
  }
  booking.paymentOrderId = order.id;
  await booking.save();

  return ok({ keyId: razorpayKeyId(), order: { id: order.id, amount: order.amount, currency: order.currency } }, 201);
});
