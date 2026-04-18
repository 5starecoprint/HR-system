import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/api-auth";
import { calcFullPayroll } from "@/lib/calculations";
import type { Driver, Attendance } from "@/lib/types";

export async function POST(req: NextRequest) {
  const { error: authError } = await requireAdmin();
  if (authError) return authError;

  const supabase = await createClient();
  const { payMonth, monthStart, monthEnd } = await req.json();

  // Get all active drivers
  const { data: drivers, error: driversError } = await supabase
    .from("drivers")
    .select("*")
    .eq("status", "active");

  if (driversError) return NextResponse.json({ error: driversError.message }, { status: 500 });
  if (!drivers || drivers.length === 0) {
    return NextResponse.json({ error: "No active drivers found" }, { status: 400 });
  }

  // Get all attendance for the month
  const { data: attendance, error: attError } = await supabase
    .from("attendance")
    .select("*")
    .gte("date", monthStart)
    .lte("date", monthEnd);

  if (attError) return NextResponse.json({ error: attError.message }, { status: 500 });

  const payrollRows = drivers.map((driver: Driver) => {
    const driverAttendance = (attendance ?? []).filter(
      (a: Attendance) => a.driver_id === driver.id
    );
    const calc = calcFullPayroll(driver, driverAttendance);

    return {
      driver_id: driver.id,
      pay_month: payMonth,
      basic_salary: calc.basicSalary,
      ot_hours: calc.otHours,
      ot_amount: calc.otAmount,
      gross_pay: calc.grossPay,
      epf_employee: calc.epfEmployee,
      epf_employer: calc.epfEmployer,
      socso_employee: calc.socsoEmployee,
      socso_employer: calc.socsoEmployer,
      eis_employee: calc.eisEmployee,
      eis_employer: calc.eisEmployer,
      pcb: calc.pcb,
      net_pay: calc.netPay,
      status: "draft",
    };
  });

  const { error: upsertError } = await supabase
    .from("payroll")
    .upsert(payrollRows, { onConflict: "driver_id,pay_month" });

  if (upsertError) return NextResponse.json({ error: upsertError.message }, { status: 500 });

  return NextResponse.json({ count: payrollRows.length });
}
