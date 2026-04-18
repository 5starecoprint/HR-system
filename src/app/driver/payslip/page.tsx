import { createClient } from "@/lib/supabase/server";
import { format, startOfMonth, subMonths } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Lock } from "lucide-react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

export default async function DriverPayslipPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  const params = await searchParams;
  const monthStr = params.month ?? format(new Date(), "yyyy-MM");
  const monthDate = new Date(monthStr + "-01");
  const payMonth = format(startOfMonth(monthDate), "yyyy-MM-01");

  const { data: driver } = await supabase
    .from("drivers")
    .select("id, full_name, ic_number, epf_number")
    .eq("user_id", user!.id)
    .single();

  const { data: payroll } = await supabase
    .from("payroll")
    .select("*")
    .eq("driver_id", driver!.id)
    .eq("pay_month", payMonth)
    .single();

  const prevMonth = format(subMonths(monthDate, 1), "yyyy-MM");
  const isCurrentMonth = monthStr === format(new Date(), "yyyy-MM");

  const rm = (v: number) =>
    `RM ${Number(v).toLocaleString("en-MY", { minimumFractionDigits: 2 })}`;

  return (
    <div className="p-5">
      <h1 className="text-xl font-bold text-slate-900 mb-5">My Payslip</h1>

      {/* Month nav */}
      <div className="flex items-center justify-between mb-5">
        <Link href={`/driver/payslip?month=${prevMonth}`}
          className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-100">
          <ChevronLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <span className="font-semibold text-slate-800">{format(monthDate, "MMMM yyyy")}</span>
        <Link href={`/driver/payslip?month=${format(new Date(monthStr + "-01"), "yyyy-MM")}`}
          className={`w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center hover:bg-slate-100 ${isCurrentMonth ? "opacity-30 pointer-events-none" : ""}`}>
          <ChevronRight className="w-4 h-4 text-slate-600" />
        </Link>
      </div>

      {!payroll || payroll.status !== "finalized" ? (
        <div className="text-center py-16 text-slate-400">
          <Lock className="w-12 h-12 mx-auto mb-4 text-slate-200" />
          <p className="font-medium text-slate-500">Payslip not available yet</p>
          <p className="text-sm mt-1">
            {payroll?.status === "draft"
              ? "Payroll is being processed by your employer."
              : "No payroll calculated for this month."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Employee info */}
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-400">Name</p>
                <p className="font-medium text-slate-800">{driver?.full_name}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">IC Number</p>
                <p className="font-medium text-slate-800">{driver?.ic_number}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">EPF Number</p>
                <p className="font-medium text-slate-800">{driver?.epf_number ?? "—"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Pay Period</p>
                <p className="font-medium text-slate-800">{format(monthDate, "MMMM yyyy")}</p>
              </div>
            </div>
          </div>

          {/* Earnings */}
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Earnings</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">Basic Salary</span>
                <span className="font-medium">{rm(payroll.basic_salary)}</span>
              </div>
              {Number(payroll.ot_hours) > 0 && (
                <div className="flex justify-between">
                  <span className="text-slate-600">Overtime ({Number(payroll.ot_hours).toFixed(1)} hrs)</span>
                  <span className="font-medium text-amber-600">{rm(payroll.ot_amount)}</span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-slate-100 font-semibold">
                <span>Gross Pay</span>
                <span>{rm(payroll.gross_pay)}</span>
              </div>
            </div>
          </div>

          {/* Deductions */}
          <div className="bg-white rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Deductions</p>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-600">EPF (Employee 11%)</span>
                <span className="text-red-500">({rm(payroll.epf_employee)})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">SOCSO</span>
                <span className="text-red-500">({rm(payroll.socso_employee)})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">EIS (0.4%)</span>
                <span className="text-red-500">({rm(payroll.eis_employee)})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-600">PCB (Income Tax)</span>
                <span className="text-red-500">({rm(payroll.pcb)})</span>
              </div>
            </div>
          </div>

          {/* Net pay */}
          <div className="bg-green-50 border border-green-200 rounded-xl p-5 flex justify-between items-center">
            <span className="font-bold text-slate-800 text-base">Net Pay</span>
            <span className="font-bold text-green-600 text-2xl">{rm(payroll.net_pay)}</span>
          </div>

          {/* Employer contributions */}
          <div className="bg-slate-50 rounded-xl border border-slate-200 p-4">
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-3">Employer Contributions (Reference)</p>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">EPF (Employer)</span>
                <span className="text-slate-600">{rm(payroll.epf_employer)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">SOCSO (Employer)</span>
                <span className="text-slate-600">{rm(payroll.socso_employer)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">EIS (Employer)</span>
                <span className="text-slate-600">{rm(payroll.eis_employer)}</span>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400 pb-2">
            Computer-generated payslip · {format(new Date(), "d MMM yyyy")}
          </p>
        </div>
      )}
    </div>
  );
}
