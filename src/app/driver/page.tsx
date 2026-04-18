import { createClient } from "@/lib/supabase/server";
import { format, startOfMonth, endOfMonth } from "date-fns";
import Link from "next/link";
import { Clock, FileText, Receipt, ChevronRight, TrendingUp } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function DriverHome() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: driver } = await supabase
    .from("drivers")
    .select("*")
    .eq("user_id", user!.id)
    .single();

  if (!driver) return <div className="p-6 text-slate-500">Driver profile not found.</div>;

  const today = new Date();
  const monthStart = format(startOfMonth(today), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(today), "yyyy-MM-dd");
  const payMonth = format(startOfMonth(today), "yyyy-MM-01");

  const [{ data: attendance }, { data: payroll }, { count: pendingClaims }] = await Promise.all([
    supabase
      .from("attendance")
      .select("hours_worked, ot_hours")
      .eq("driver_id", driver.id)
      .gte("date", monthStart)
      .lte("date", monthEnd),
    supabase
      .from("payroll")
      .select("net_pay, status")
      .eq("driver_id", driver.id)
      .eq("pay_month", payMonth)
      .single(),
    supabase
      .from("claims")
      .select("*", { count: "exact", head: true })
      .eq("driver_id", driver.id)
      .eq("status", "pending"),
  ]);

  const daysWorked = attendance?.length ?? 0;
  const totalOt = attendance?.reduce((s, a) => s + (a.ot_hours ?? 0), 0) ?? 0;
  const firstName = driver.full_name.split(" ")[0];

  return (
    <div className="p-5">
      {/* Greeting */}
      <div className="mb-6 pt-2">
        <p className="text-slate-500 text-sm">Good {getTimeOfDay()},</p>
        <h1 className="text-2xl font-bold text-slate-900">{firstName}</h1>
        <p className="text-sm text-slate-400 mt-0.5">{format(today, "EEEE, d MMMM yyyy")}</p>
      </div>

      {/* Month summary card */}
      <Card className="mb-5 bg-gradient-to-br from-blue-600 to-blue-700 border-0 text-white">
        <CardContent className="pt-5">
          <p className="text-blue-200 text-xs font-medium uppercase tracking-wide mb-3">
            {format(today, "MMMM yyyy")} Summary
          </p>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-2xl font-bold">{daysWorked}</p>
              <p className="text-blue-200 text-xs mt-0.5">Days worked</p>
            </div>
            <div>
              <p className="text-2xl font-bold">{Math.round(totalOt * 10) / 10}h</p>
              <p className="text-blue-200 text-xs mt-0.5">OT hours</p>
            </div>
            <div>
              {(payroll as any)?.status === "finalized" ? (
                <>
                  <p className="text-2xl font-bold">
                    RM {Number((payroll as any)?.net_pay).toLocaleString("en-MY", { minimumFractionDigits: 0 })}
                  </p>
                  <p className="text-blue-200 text-xs mt-0.5">Net pay</p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold">—</p>
                  <p className="text-blue-200 text-xs mt-0.5">Payslip pending</p>
                </>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick links */}
      <div className="space-y-2.5">
        <Link href="/driver/attendance">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 py-4">
              <div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-800">My Attendance</p>
                <p className="text-xs text-slate-400 mt-0.5">{daysWorked} days this month</p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/driver/claims/new">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 py-4">
              <div className="w-10 h-10 bg-amber-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-amber-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-800">Submit Claim</p>
                <p className="text-xs text-slate-400 mt-0.5">Fuel, toll, parking, outstation</p>
              </div>
              {(pendingClaims ?? 0) > 0 && (
                <Badge className="bg-amber-100 text-amber-700 border-0 text-xs mr-1">
                  {pendingClaims} pending
                </Badge>
              )}
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </CardContent>
          </Card>
        </Link>

        <Link href="/driver/payslip">
          <Card className="hover:shadow-md transition-shadow cursor-pointer">
            <CardContent className="flex items-center gap-4 py-4">
              <div className="w-10 h-10 bg-green-50 rounded-xl flex items-center justify-center flex-shrink-0">
                <Receipt className="w-5 h-5 text-green-600" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-slate-800">My Payslip</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {(payroll as any)?.status === "finalized" ? "Available" : "Not yet finalized"}
                </p>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-300" />
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Salary info */}
      <div className="mt-5 p-4 bg-slate-100 rounded-xl">
        <div className="flex items-center gap-2 mb-1">
          <TrendingUp className="w-4 h-4 text-slate-400" />
          <span className="text-xs font-medium text-slate-500">Monthly Base Salary</span>
        </div>
        <p className="text-xl font-bold text-slate-800">
          RM {Number(driver.monthly_salary).toLocaleString("en-MY", { minimumFractionDigits: 2 })}
        </p>
      </div>
    </div>
  );
}

function getTimeOfDay() {
  const h = new Date().getHours();
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  return "evening";
}
