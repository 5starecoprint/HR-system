import { createClient } from "@/lib/supabase/server";
import { format, startOfMonth, endOfMonth, addMonths, subMonths } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Attendance } from "@/lib/types";

const DAY_TYPE_STYLE: Record<string, string> = {
  weekday: "bg-slate-100 text-slate-600",
  rest_day: "bg-blue-100 text-blue-600",
  public_holiday: "bg-red-100 text-red-600",
};

export default async function DriverAttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const params = await searchParams;
  const monthStr = params.month ?? format(new Date(), "yyyy-MM");
  const monthDate = new Date(monthStr + "-01");

  const { data: driverRaw } = await supabase
    .from("drivers")
    .select("id")
    .eq("user_id", user!.id)
    .single();
  const driver = driverRaw as { id: string } | null;

  const start = format(startOfMonth(monthDate), "yyyy-MM-dd");
  const end = format(endOfMonth(monthDate), "yyyy-MM-dd");

  const { data: attendanceRaw } = await supabase
    .from("attendance")
    .select("*")
    .eq("driver_id", driver!.id)
    .gte("date", start)
    .lte("date", end)
    .order("date", { ascending: false });
  const attendance = attendanceRaw as Attendance[] | null;

  const totalDays = attendance?.length ?? 0;
  const totalOt = attendance?.reduce((s, a) => s + (a.ot_hours ?? 0), 0) ?? 0;
  const totalHours = attendance?.reduce((s, a) => s + (a.hours_worked ?? 0), 0) ?? 0;

  const prevMonth = format(subMonths(monthDate, 1), "yyyy-MM");
  const nextMonth = format(addMonths(monthDate, 1), "yyyy-MM");
  const isCurrentMonth = monthStr === format(new Date(), "yyyy-MM");

  return (
    <div className="p-5">
      <h1 className="text-xl font-bold text-slate-900 mb-5">My Attendance</h1>

      {/* Month nav */}
      <div className="flex items-center justify-between mb-5">
        <Link href={`/driver/attendance?month=${prevMonth}`}
          className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-100">
          <ChevronLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <span className="font-semibold text-slate-800">{format(monthDate, "MMMM yyyy")}</span>
        <Link href={`/driver/attendance?month=${nextMonth}`}
          className={`w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-100 ${isCurrentMonth ? "opacity-30 pointer-events-none" : ""}`}>
          <ChevronRight className="w-4 h-4 text-slate-600" />
        </Link>
      </div>

      {/* Summary pills */}
      <div className="grid grid-cols-3 gap-2 mb-5">
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
          <p className="text-xl font-bold text-slate-900">{totalDays}</p>
          <p className="text-xs text-slate-400 mt-0.5">Days</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
          <p className="text-xl font-bold text-slate-900">{Math.round(totalHours * 10) / 10}</p>
          <p className="text-xs text-slate-400 mt-0.5">Total hrs</p>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-3 text-center">
          <p className="text-xl font-bold text-amber-600">{Math.round(totalOt * 10) / 10}</p>
          <p className="text-xs text-slate-400 mt-0.5">OT hrs</p>
        </div>
      </div>

      {/* Attendance list */}
      <div className="space-y-2">
        {attendance?.map((a) => (
          <div key={a.id} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="font-medium text-slate-800">
                {format(new Date(a.date), "EEEE, d MMM")}
              </span>
              <Badge className={`${DAY_TYPE_STYLE[a.day_type] ?? ""} border-0 text-xs capitalize`}>
                {a.day_type.replace("_", " ")}
              </Badge>
            </div>
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <span>In: <strong className="text-slate-700">{a.clock_in ? format(new Date(a.clock_in), "HH:mm") : "—"}</strong></span>
              <span>Out: <strong className="text-slate-700">{a.clock_out ? format(new Date(a.clock_out), "HH:mm") : "—"}</strong></span>
              <span>{a.hours_worked}h worked</span>
              {(a.ot_hours ?? 0) > 0 && (
                <span className="text-amber-600 font-medium">+{a.ot_hours}h OT</span>
              )}
            </div>
          </div>
        ))}
        {(!attendance || attendance.length === 0) && (
          <div className="text-center py-12 text-slate-400">
            <Clock className="w-10 h-10 mx-auto mb-3 text-slate-200" />
            <p>No attendance records for this month.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function Clock({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
