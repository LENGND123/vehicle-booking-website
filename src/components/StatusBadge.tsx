import { STATUS_TEXT } from "@/lib/client";

const COLORS: Record<string, string> = {
  requested: "bg-amber-100 text-amber-800",
  accepted: "bg-gray-200 text-gray-800",
  arrived: "bg-gray-300 text-gray-900",
  ongoing: "bg-gray-950 text-white",
  completed: "bg-green-100 text-green-800",
  cancelled: "bg-gray-200 text-gray-700",
  not_started: "bg-gray-200 text-gray-700",
  pending: "bg-amber-100 text-amber-800",
  approved: "bg-green-100 text-green-800",
  rejected: "bg-red-100 text-red-800",
};

export default function StatusBadge({ status }: { status: string }) {
  return (
    <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${COLORS[status] ?? "bg-gray-100"}`}>
      {STATUS_TEXT[status] ?? status}
    </span>
  );
}
