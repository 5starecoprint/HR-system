"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Papa from "papaparse";
import { Button } from "@/components/ui/button";
import { Upload, FileUp, AlertCircle, CheckCircle2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { format, isWeekend } from "date-fns";

interface DriverOption {
  id: string;
  full_name: string;
  ic_number: string;
}

interface Holiday {
  date: string;
  name: string;
}

interface ParsedRow {
  ic_number: string;
  name: string;
  date: string;
  clock_in: string;
  clock_out: string;
  hours_worked: number;
  ot_hours: number;
  day_type: string;
  driver_id?: string;
  matched: boolean;
}

export default function AttendanceUpload({
  drivers,
  holidays,
  currentMonth,
}: {
  drivers: DriverOption[];
  holidays: Holiday[];
  currentMonth: string;
}) {
  const [open, setOpen] = useState(false);
  const [preview, setPreview] = useState<ParsedRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"upload" | "preview">("upload");
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const holidayDates = new Set(holidays.map((h) => h.date));

  function getDayType(dateStr: string): "weekday" | "rest_day" | "public_holiday" {
    if (holidayDates.has(dateStr)) return "public_holiday";
    const d = new Date(dateStr);
    if (isWeekend(d)) return "rest_day";
    return "weekday";
  }

  function parseTime(raw: string): Date | null {
    if (!raw) return null;
    const d = new Date(raw);
    if (!isNaN(d.getTime())) return d;
    // Try HH:mm or H:mm format
    const match = raw.match(/^(\d{1,2}):(\d{2})$/);
    if (match) {
      const base = new Date();
      base.setHours(parseInt(match[1]), parseInt(match[2]), 0, 0);
      return base;
    }
    return null;
  }

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const rows = results.data as Record<string, string>[];

        // Auto-detect columns (flexible column names from ZKTeco / other machines)
        const colMap = (row: Record<string, string>) => {
          const keys = Object.keys(row);
          const find = (patterns: string[]) =>
            keys.find((k) => patterns.some((p) => k.toLowerCase().includes(p))) ?? "";
          return {
            ic: row[find(["ic", "id", "no."])] ?? "",
            name: row[find(["name"])] ?? "",
            date: row[find(["date"])] ?? "",
            clockIn: row[find(["in", "clock in", "check in"])] ?? "",
            clockOut: row[find(["out", "clock out", "check out"])] ?? "",
          };
        };

        const parsed: ParsedRow[] = rows.map((row) => {
          const mapped = colMap(row);
          const ic = mapped.ic.replace(/[-\s]/g, "");
          const driver = drivers.find(
            (d) => d.ic_number.replace(/[-\s]/g, "") === ic || d.full_name.toLowerCase() === mapped.name.toLowerCase()
          );

          // Compute hours worked
          const dateStr = mapped.date;
          const inTime = parseTime(mapped.clockIn);
          const outTime = parseTime(mapped.clockOut);
          let hoursWorked = 0;
          if (inTime && outTime) {
            hoursWorked = Math.max(0, (outTime.getTime() - inTime.getTime()) / 3600000);
          }
          const dayType = getDayType(dateStr);
          const otHours = dayType === "weekday" ? Math.max(0, hoursWorked - 8) : hoursWorked;

          return {
            ic_number: mapped.ic,
            name: mapped.name,
            date: dateStr,
            clock_in: mapped.clockIn,
            clock_out: mapped.clockOut,
            hours_worked: Math.round(hoursWorked * 100) / 100,
            ot_hours: Math.round(otHours * 100) / 100,
            day_type: dayType,
            driver_id: driver?.id,
            matched: !!driver,
          };
        });

        setPreview(parsed);
        setStep("preview");
      },
    });
  }

  async function handleImport() {
    setLoading(true);
    const valid = preview.filter((r) => r.matched && r.date);

    const res = await fetch("/api/attendance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ rows: valid }),
    });

    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Import failed");
    } else {
      toast.success(`${data.imported} records imported`);
      setOpen(false);
      setStep("upload");
      setPreview([]);
      router.refresh();
    }
    setLoading(false);
  }

  const unmatched = preview.filter((r) => !r.matched).length;

  return (
    <>
      <Button className="gap-2 bg-blue-600 hover:bg-blue-500" onClick={() => setOpen(true)}>
        <Upload className="w-4 h-4" /> Upload CSV
      </Button>
      <Dialog open={open} onOpenChange={(v) => { setOpen(v); if (!v) { setStep("upload"); setPreview([]); } }}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload Attendance CSV</DialogTitle>
        </DialogHeader>

        {step === "upload" && (
          <div className="mt-4">
            <div
              className="border-2 border-dashed border-slate-200 rounded-xl p-10 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
              onClick={() => inputRef.current?.click()}
            >
              <FileUp className="w-10 h-10 mx-auto mb-3 text-slate-300" />
              <p className="font-medium text-slate-700">Click to upload CSV file</p>
              <p className="text-sm text-slate-400 mt-1">
                From ZKTeco or any fingerprint machine export
              </p>
              <p className="text-xs text-slate-400 mt-2">
                Expected columns: IC Number, Name, Date, Clock In, Clock Out
              </p>
            </div>
            <input ref={inputRef} type="file" accept=".csv" className="hidden" onChange={handleFile} />
          </div>
        )}

        {step === "preview" && (
          <div className="mt-4 space-y-4">
            {unmatched > 0 && (
              <div className="flex items-start gap-2 bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm text-amber-700">
                <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <span>{unmatched} row(s) could not be matched to a driver — they will be skipped.</span>
              </div>
            )}
            <div className="text-sm text-slate-600">
              <span className="font-medium text-green-600">{preview.filter((r) => r.matched).length} records</span> will be imported.
            </div>
            <div className="max-h-64 overflow-y-auto rounded-lg border border-slate-200">
              <table className="w-full text-xs">
                <thead className="sticky top-0 bg-slate-50">
                  <tr className="border-b border-slate-200">
                    <th className="text-left px-3 py-2 font-medium text-slate-600">Name</th>
                    <th className="text-left px-3 py-2 font-medium text-slate-600">Date</th>
                    <th className="text-left px-3 py-2 font-medium text-slate-600">In</th>
                    <th className="text-left px-3 py-2 font-medium text-slate-600">Out</th>
                    <th className="text-right px-3 py-2 font-medium text-slate-600">Hours</th>
                    <th className="text-right px-3 py-2 font-medium text-slate-600">OT</th>
                    <th className="px-3 py-2" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {preview.map((row, i) => (
                    <tr key={i} className={row.matched ? "" : "bg-red-50"}>
                      <td className="px-3 py-2 font-medium">{row.name || row.ic_number}</td>
                      <td className="px-3 py-2 text-slate-500">{row.date}</td>
                      <td className="px-3 py-2 text-slate-500">{row.clock_in}</td>
                      <td className="px-3 py-2 text-slate-500">{row.clock_out}</td>
                      <td className="px-3 py-2 text-right">{row.hours_worked}h</td>
                      <td className="px-3 py-2 text-right text-amber-600">{row.ot_hours > 0 ? `${row.ot_hours}h` : "—"}</td>
                      <td className="px-3 py-2">
                        {row.matched
                          ? <CheckCircle2 className="w-3.5 h-3.5 text-green-500" />
                          : <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                        }
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="flex-1" onClick={() => { setStep("upload"); setPreview([]); }}>
                Back
              </Button>
              <Button
                className="flex-1 bg-blue-600 hover:bg-blue-500"
                onClick={handleImport}
                disabled={loading || preview.filter((r) => r.matched).length === 0}
              >
                {loading ? "Importing…" : `Import ${preview.filter((r) => r.matched).length} Records`}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
    </>
  );
}
