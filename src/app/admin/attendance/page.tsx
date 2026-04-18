import { createClient } from "@/lib/supabase/server";
import { format, startOfMonth, endOfMonth } from "date-fns";
import AttendanceUpload from "@/components/admin/AttendanceUpload";
import AttendanceTable from "@/components/admin/AttendanceTable";

export default async function AttendancePage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;
  const monthStr = params.month ?? format(new Date(), "yyyy-MM");
  const monthDate = new Date(monthStr + "-01");
  const start = format(startOfMonth(monthDate), "yyyy-MM-dd");
  const end = format(endOfMonth(monthDate), "yyyy-MM-dd");

  const [{ data: attendance }, { data: drivers }, { data: holidays }] = await Promise.all([
    supabase
      .from("attendance")
      .select("*, drivers(full_name)")
      .gte("date", start)
      .lte("date", end)
      .order("date", { ascending: true }),
    supabase.from("drivers").select("id, full_name, ic_number").eq("status", "active").order("full_name"),
    supabase.from("public_holidays").select("*").gte("date", start).lte("date", end),
  ]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance</h1>
          <p className="text-slate-500 mt-1">Upload and manage driver attendance records</p>
        </div>
        <AttendanceUpload drivers={drivers ?? []} holidays={holidays ?? []} currentMonth={monthStr} />
      </div>

      <AttendanceTable
        attendance={(attendance ?? []) as any[]}
        currentMonth={monthStr}
      />
    </div>
  );
}
