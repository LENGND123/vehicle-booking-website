import { isValidObjectId } from "mongoose";
import { HttpError, handler, ok, requireSession } from "@/lib/api";
import { getRazorpayPayment, verifyRazorpaySignature } from "@/lib/razorpay";
import { Booking } from "@/models/Booking";

export const POST = handler(async (req) => {
  const session = await requireSession("user");
  const { bookingId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();
  if (typeof bookingId !== "string" || !isValidObjectId(bookingId)) {
    throw new HttpError(400, "A valid ride is required.");
  }

  const booking = await Booking.findOne({ _id: bookingId, user: session.id });
  if (!booking) throw new HttpError(404, "Ride not found.");
  if (booking.status !== "completed") throw new HttpError(400, "Payment is available after your ride is completed.");
  if (booking.paymentStatus === "paid") return ok({ paymentStatus: "paid" });
  if (
    !booking.paymentOrderId ||
    (razorpay_order_id !== undefined && razorpay_order_id !== booking.paymentOrderId)
  ) {
    throw new HttpError(400, "Payment order does not match this ride.");
  }

  const hasCallbackData =
    razorpay_order_id !== undefined ||
    razorpay_payment_id !== undefined ||
    razorpay_signature !== undefined;
  let paymentId: string;
  if (hasCallbackData) {
    if (
      razorpay_order_id !== booking.paymentOrderId ||
      typeof razorpay_payment_id !== "string" ||
      typeof razorpay_signature !== "string"
    ) {
      throw new HttpError(400, "Payment verification details are incomplete.");
    }
    if (!verifyRazorpaySignature(booking.paymentOrderId, razorpay_payment_id, razorpay_signature)) {
      throw new HttpError(400, "Payment verification failed. Please contact support if money was deducted.");
    }
    paymentId = razorpay_payment_id;
  } else if (booking.paymentStatus === "pending" && booking.paymentId) {
    paymentId = booking.paymentId;
  } else {
    throw new HttpError(400, "Payment verification details are missing.");
  }

  booking.paymentId = paymentId;
  booking.paymentStatus = "pending";
  await booking.save();

  const payment = await getRazorpayPayment(paymentId);
  const expectedAmount = Math.round(booking.fare * 100);
  if (
    payment.id !== paymentId ||
    payment.order_id !== booking.paymentOrderId ||
    payment.amount !== expectedAmount ||
    payment.currency !== "INR"
  ) {
    booking.paymentStatus = "unpaid";
    booking.set("paymentId", null);
    await booking.save();
    throw new HttpError(400, "Payment details do not match this ride.");
  }

  if (payment.status === "captured") {
    booking.paymentStatus = "paid";
    booking.paymentPaidAt = new Date();
    await booking.save();
    return ok({ paymentStatus: "paid" });
  }

  if (payment.status === "failed") {
    booking.paymentStatus = "unpaid";
    booking.set("paymentId", null);
    await booking.save();
    throw new HttpError(402, "Payment was not completed. You can try again.");
  }

  booking.paymentStatus = "pending";
  await booking.save();
  return ok({ paymentStatus: "pending" }, 202);
});
