"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { format, addMonths, subMonths } from "date-fns";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ChevronLeft, ChevronRight, Calculator, Lock, Download, AlertCircle } from "lucide-react";
import { toast } from "sonner";

interface PayrollRow {
  id: string;
  driver_id: string;
  basic_salary: number;
  ot_hours: number;
  ot_amount: number;
  gross_pay: number;
  epf_employee: number;
  epf_employer: number;
  socso_employee: number;
  socso_employer: number;
  eis_employee: number;
  eis_employer: number;
  pcb: number;
  net_pay: number;
  status: string;
  drivers: { full_name: string; ic_number: string; epf_number: string | null };
}

export default function PayrollClient({
  payroll,
  drivers,
  currentMonth,
  payMonth,
  monthStart,
  monthEnd,
}: {
  payroll: PayrollRow[];
  drivers: any[];
  currentMonth: string;
  payMonth: string;
  monthStart: string;
  monthEnd: string;
}) {
  const router = useRouter();
  const [calculating, setCalculating] = useState(false);
  const [finalizing, setFinalizing] = useState(false);
  const monthDate = new Date(currentMonth + "-01");

  const isFinalized = payroll.length > 0 && payroll.every((p) => p.status === "finalized");
  const isDraft = payroll.length > 0 && !isFinalized;

  const totalGross = payroll.reduce((s, p) => s + Number(p.gross_pay), 0);
  const totalNet = payroll.reduce((s, p) => s + Number(p.net_pay), 0);
  const totalEmployerCost = payroll.reduce(
    (s, p) => s + Number(p.gross_pay) + Number(p.epf_employer) + Number(p.socso_employer) + Number(p.eis_employer),
    0
  );

  function navigate(delta: number) {
    const newMonth = delta > 0 ? addMonths(monthDate, 1) : subMonths(monthDate, 1);
    router.push(`/admin/payroll?month=${format(newMonth, "yyyy-MM")}`);
  }

  async function handleCalculate() {
    setCalculating(true);
    const res = await fetch("/api/payroll/calculate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payMonth, monthStart, monthEnd }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to calculate payroll");
    } else {
      toast.success(`Payroll calculated for ${data.count} drivers`);
      router.refresh();
    }
    setCalculating(false);
  }

  async function handleFinalize() {
    if (!confirm(`Finalize payroll for ${format(monthDate, "MMMM yyyy")}? This cannot be undone.`)) return;
    setFinalizing(true);
    const res = await fetch("/api/payroll/finalize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ payMonth }),
    });
    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to finalize");
    } else {
      toast.success("Payroll finalized");
      router.refresh();
    }
    setFinalizing(false);
  }

  async function downloadPayslip(payrollId: string, driverName: string) {
    toast.info(`Generating payslip for ${driverName}…`);
    const res = await fetch(`/api/payslip/${payrollId}/pdf`);
    if (!res.ok) {
      toast.error("Failed to generate payslip");
      return;
    }
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `payslip-${driverName.replace(/\s+/g, "-")}-${currentMonth}.pdf`;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="space-y-6">
      {/* Month nav + actions */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => navigate(-1)}>
            <ChevronLeft className="w-4 h-4" />
          </Button>
          <span className="font-semibold text-slate-800 min-w-36 text-center">
            {format(monthDate, "MMMM yyyy")}
          </span>
          <Button variant="outline" size="sm" className="h-8 w-8 p-0" onClick={() => navigate(1)}>
            <ChevronRight className="w-4 h-4" />
          </Button>
        </div>

        <div className="flex gap-3">
          {!isFinalized && (
            <Button
              onClick={handleCalculate}
              disabled={calculating}
              variant="outline"
              className="gap-2"
            >
              <Calculator className="w-4 h-4" />
              {calculating ? "Calculating…" : isDraft ? "Recalculate" : "Calculate Payroll"}
            </Button>
          )}
          {isDraft && (
            <Button
              onClick={handleFinalize}
              disabled={finalizing}
              className="gap-2 bg-green-600 hover:bg-green-500"
            >
              <Lock className="w-4 h-4" />
              {finalizing ? "Finalizing…" : "Finalize Payroll"}
            </Button>
          )}
          {isFinalized && (
            <Badge className="bg-green-100 text-green-700 border-0 px-4 py-2">
              Finalized
            </Badge>
          )}
        </div>
      </div>

      {/* Summary cards */}
      {payroll.length > 0 && (
        <div className="grid grid-cols-3 gap-4">
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs text-slate-500 mb-1">Total Gross Pay</p>
              <p className="text-2xl font-bold text-slate-900">
                RM {totalGross.toLocaleString("en-MY", { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs text-slate-500 mb-1">Total Net Pay</p>
              <p className="text-2xl font-bold text-green-600">
                RM {totalNet.toLocaleString("en-MY", { minimumFractionDigits: 2 })}
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5">
              <p className="text-xs text-slate-500 mb-1">Total Employer Cost</p>
              <p className="text-2xl font-bold text-slate-900">
                RM {totalEmployerCost.toLocaleString("en-MY", { minimumFractionDigits: 2 })}
              </p>
              <p className="text-xs text-slate-400 mt-1">incl. EPF, SOCSO, EIS</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Payroll table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-sm whitespace-nowrap">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-4 py-3.5 font-medium text-slate-600">Driver</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">Basic (RM)</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">OT hrs</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">OT (RM)</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">Gross (RM)</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">EPF ee</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">EPF er</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">SOCSO</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">EIS</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600">PCB</th>
              <th className="text-right px-4 py-3.5 font-medium text-slate-600 bg-green-50">Net (RM)</th>
              <th className="px-4 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {payroll.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-4 py-3.5 font-medium text-slate-900">{p.drivers?.full_name}</td>
                <td className="px-4 py-3.5 text-right text-slate-600">{Number(p.basic_salary).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right text-amber-600">{Number(p.ot_hours).toFixed(1)}</td>
                <td className="px-4 py-3.5 text-right text-amber-600">{Number(p.ot_amount).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right font-medium">{Number(p.gross_pay).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right text-red-500">{Number(p.epf_employee).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right text-slate-500">{Number(p.epf_employer).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right text-red-500">{Number(p.socso_employee).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right text-red-500">{Number(p.eis_employee).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right text-red-500">{Number(p.pcb).toFixed(2)}</td>
                <td className="px-4 py-3.5 text-right font-bold text-green-600 bg-green-50">
                  {Number(p.net_pay).toFixed(2)}
                </td>
                <td className="px-4 py-3.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-7 gap-1.5 text-slate-600 text-xs"
                    onClick={() => downloadPayslip(p.id, p.drivers?.full_name)}
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </Button>
                </td>
              </tr>
            ))}
            {payroll.length === 0 && (
              <tr>
                <td colSpan={12} className="text-center py-12 text-slate-400">
                  <div className="flex flex-col items-center gap-3">
                    <AlertCircle className="w-8 h-8 text-slate-300" />
                    <div>
                      <p className="font-medium text-slate-500">No payroll calculated yet</p>
                      <p className="text-sm mt-1">
                        Make sure attendance for this month is uploaded, then click &ldquo;Calculate Payroll&rdquo;.
                      </p>
                    </div>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
