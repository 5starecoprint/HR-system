import { createClient } from "@/lib/supabase/server";
import { format, startOfMonth, endOfMonth } from "date-fns";
import PayrollClient from "@/components/admin/PayrollClient";

export default async function PayrollPage({
  searchParams,
}: {
  searchParams: Promise<{ month?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;
  const monthStr = params.month ?? format(new Date(), "yyyy-MM");
  const monthDate = new Date(monthStr + "-01");
  const monthStart = format(startOfMonth(monthDate), "yyyy-MM-dd");
  const monthEnd = format(endOfMonth(monthDate), "yyyy-MM-dd");
  const payMonth = format(startOfMonth(monthDate), "yyyy-MM-01");

  const [{ data: payroll }, { data: drivers }] = await Promise.all([
    supabase
      .from("payroll")
      .select("*, drivers(full_name, ic_number, epf_number, monthly_salary)")
      .eq("pay_month", payMonth)
      .order("drivers(full_name)"),
    supabase.from("drivers").select("*").eq("status", "active").order("full_name"),
  ]);

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Payroll</h1>
        <p className="text-slate-500 mt-1">Calculate and finalize monthly payroll</p>
      </div>

      <PayrollClient
        payroll={(payroll ?? []) as any[]}
        drivers={(drivers ?? []) as any[]}
        currentMonth={monthStr}
        payMonth={payMonth}
        monthStart={monthStart}
        monthEnd={monthEnd}
      />
    </div>
  );
}
