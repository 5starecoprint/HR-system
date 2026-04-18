"use client";

import { useRouter } from "next/navigation";
import { format, addMonths, subMonths } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const DAY_TYPE_BADGE: Record<string, string> = {
  weekday: "bg-slate-100 text-slate-600",
  rest_day: "bg-blue-100 text-blue-600",
  public_holiday: "bg-red-100 text-red-600",
};

const DAY_TYPE_LABEL: Record<string, string> = {
  weekday: "Weekday",
  rest_day: "Rest Day",
  public_holiday: "Public Holiday",
};

export default function AttendanceTable({
  attendance,
  currentMonth,
}: {
  attendance: any[];
  currentMonth: string;
}) {
  const router = useRouter();
  const monthDate = new Date(currentMonth + "-01");

  function navigate(delta: number) {
    const newMonth = delta > 0 ? addMonths(monthDate, 1) : subMonths(monthDate, 1);
    router.push(`/admin/attendance?month=${format(newMonth, "yyyy-MM")}`);
  }

  const totalOt = attendance.reduce((s, a) => s + (a.ot_hours ?? 0), 0);
  const totalDays = attendance.length;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => navigate(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="font-semibold text-slate-800 min-w-32 text-center">
            {format(monthDate, "MMMM yyyy")}
          </span>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => navigate(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>
        <div className="text-sm text-slate-500">
          <span className="font-medium text-slate-800">{totalDays}</span> records ·{" "}
          <span className="font-medium text-amber-600">{Math.round(totalOt * 10) / 10}h</span> OT
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Driver</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Date</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Clock In</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Clock Out</th>
              <th className="text-right px-5 py-3.5 font-medium text-slate-600">Hours</th>
              <th className="text-right px-5 py-3.5 font-medium text-slate-600">OT Hours</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Day Type</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {attendance.map((a) => (
              <tr key={a.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-3.5 font-medium text-slate-900">{a.drivers?.full_name}</td>
                <td className="px-5 py-3.5 text-slate-600">
                  {format(new Date(a.date), "d MMM yyyy (EEE)")}
                </td>
                <td className="px-5 py-3.5 text-slate-600 font-mono text-xs">
                  {a.clock_in ? format(new Date(a.clock_in), "HH:mm") : "—"}
                </td>
                <td className="px-5 py-3.5 text-slate-600 font-mono text-xs">
                  {a.clock_out ? format(new Date(a.clock_out), "HH:mm") : "—"}
                </td>
                <td className="px-5 py-3.5 text-right font-medium">
                  {a.hours_worked != null ? `${a.hours_worked}h` : "—"}
                </td>
                <td className="px-5 py-3.5 text-right text-amber-600 font-medium">
                  {a.ot_hours > 0 ? `${a.ot_hours}h` : "—"}
                </td>
                <td className="px-5 py-3.5">
                  <Badge className={`${DAY_TYPE_BADGE[a.day_type] ?? ""} border-0 text-xs`}>
                    {DAY_TYPE_LABEL[a.day_type] ?? a.day_type}
                  </Badge>
                </td>
              </tr>
            ))}
            {attendance.length === 0 && (
              <tr>
                <td colSpan={7} className="text-center py-12 text-slate-400">
                  No attendance records for this month. Upload a CSV to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
