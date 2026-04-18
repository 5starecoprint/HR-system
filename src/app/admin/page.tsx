import { createClient } from "@/lib/supabase/server";
import { format, startOfMonth, endOfMonth } from "date-fns";
import { Users, Clock, FileText, DollarSign, AlertCircle, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export default async function AdminDashboard() {
  const supabase = await createClient();
  const today = new Date();
  const monthStart = format(startOfMonth(today), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(today), "yyyy-MM-dd");
  const todayStr = format(today, "yyyy-MM-dd");
  const currentMonth = format(startOfMonth(today), "yyyy-MM-01");

  const [
    { count: totalDrivers },
    { count: todayAttendance },
    { count: pendingClaims },
    { data: payrollStatus },
    { data: recentClaims },
  ] = await Promise.all([
    supabase.from("drivers").select("*", { count: "exact", head: true }).eq("status", "active"),
    supabase.from("attendance").select("*", { count: "exact", head: true }).eq("date", todayStr),
    supabase.from("claims").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("payroll").select("status").eq("pay_month", currentMonth).limit(1),
    supabase
      .from("claims")
      .select("*, drivers(full_name)")
      .eq("status", "pending")
      .order("submitted_at", { ascending: false })
      .limit(5),
  ]);

  const payrollMonth = format(today, "MMMM yyyy");
  const payrollStatusTyped = payrollStatus as Array<{ status: string }> | null;
  const payrollFinalized = payrollStatusTyped && payrollStatusTyped.length > 0 && payrollStatusTyped[0].status === "finalized";
  const payrollDraft = payrollStatusTyped && payrollStatusTyped.length > 0 && payrollStatusTyped[0].status === "draft";
  const recentClaimsTyped = recentClaims as Array<{ id: string; type: string; amount: number; drivers: { full_name: string } | null }> | null;

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 mt-1">{format(today, "EEEE, d MMMM yyyy")}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-slate-500">Active Drivers</CardTitle>
            <Users className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">{totalDrivers ?? 0}</p>
            <p className="text-xs text-slate-400 mt-1">Total enrolled</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-slate-500">Clocked In Today</CardTitle>
            <Clock className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">{todayAttendance ?? 0}</p>
            <p className="text-xs text-slate-400 mt-1">of {totalDrivers ?? 0} drivers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-slate-500">Pending Claims</CardTitle>
            <FileText className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-slate-900">{pendingClaims ?? 0}</p>
            <p className="text-xs text-slate-400 mt-1">Awaiting review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2 flex flex-row items-center justify-between">
            <CardTitle className="text-sm font-medium text-slate-500">{payrollMonth} Payroll</CardTitle>
            <DollarSign className="w-4 h-4 text-slate-400" />
          </CardHeader>
          <CardContent>
            {payrollFinalized ? (
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <Badge className="bg-green-100 text-green-700 border-0">Finalized</Badge>
              </div>
            ) : payrollDraft ? (
              <Badge className="bg-amber-100 text-amber-700 border-0">Draft</Badge>
            ) : (
              <Badge className="bg-slate-100 text-slate-600 border-0">Not started</Badge>
            )}
            <p className="text-xs text-slate-400 mt-2">Current month</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Link href="/admin/attendance">
              <Button variant="outline" className="w-full justify-start gap-3">
                <Clock className="w-4 h-4 text-blue-500" />
                Upload Attendance CSV
              </Button>
            </Link>
            <Link href="/admin/claims">
              <Button variant="outline" className="w-full justify-start gap-3">
                <FileText className="w-4 h-4 text-amber-500" />
                Review Claims
                {(pendingClaims ?? 0) > 0 && (
                  <Badge className="ml-auto bg-amber-100 text-amber-700 border-0 text-xs">
                    {pendingClaims}
                  </Badge>
                )}
              </Button>
            </Link>
            <Link href="/admin/payroll">
              <Button variant="outline" className="w-full justify-start gap-3">
                <DollarSign className="w-4 h-4 text-green-500" />
                Run Payroll — {payrollMonth}
              </Button>
            </Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Recent Pending Claims</CardTitle>
          </CardHeader>
          <CardContent>
            {!recentClaimsTyped || recentClaimsTyped.length === 0 ? (
              <div className="text-center py-6 text-slate-400">
                <CheckCircle2 className="w-8 h-8 mx-auto mb-2 text-green-400" />
                <p className="text-sm">All claims reviewed</p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentClaimsTyped.map((claim) => (
                  <div key={claim.id} className="flex items-center justify-between text-sm">
                    <div>
                      <p className="font-medium text-slate-800">
                        {claim.drivers?.full_name}
                      </p>
                      <p className="text-slate-400 capitalize">
                        {claim.type} — RM {Number(claim.amount).toFixed(2)}
                      </p>
                    </div>
                    <Badge className="bg-amber-100 text-amber-700 border-0 text-xs">Pending</Badge>
                  </div>
                ))}
                <Link href="/admin/claims">
                  <Button variant="ghost" size="sm" className="w-full mt-2 text-blue-600">
                    View all claims →
                  </Button>
                </Link>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
