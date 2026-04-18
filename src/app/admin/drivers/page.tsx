import { createClient } from "@/lib/supabase/server";
import { Badge } from "@/components/ui/badge";
import { format } from "date-fns";
import AddDriverDialog from "@/components/admin/AddDriverDialog";
import EditDriverDialog from "@/components/admin/EditDriverDialog";
import type { Driver } from "@/lib/types";

export default async function DriversPage() {
  const supabase = await createClient();
  const { data: driversRaw } = await supabase
    .from("drivers")
    .select("*")
    .order("full_name");
  const drivers = driversRaw as Driver[] | null;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Drivers</h1>
          <p className="text-slate-500 mt-1">{drivers?.length ?? 0} drivers enrolled</p>
        </div>
        <AddDriverDialog />
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Name</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">IC Number</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Phone</th>
              <th className="text-right px-5 py-3.5 font-medium text-slate-600">Salary (RM)</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">EPF No.</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Joined</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Status</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {drivers?.map((driver) => (
              <tr key={driver.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4 font-medium text-slate-900">{driver.full_name}</td>
                <td className="px-5 py-4 text-slate-600 font-mono text-xs">{driver.ic_number}</td>
                <td className="px-5 py-4 text-slate-600">{driver.phone ?? "—"}</td>
                <td className="px-5 py-4 text-right font-medium text-slate-900">
                  {Number(driver.monthly_salary).toLocaleString("en-MY", { minimumFractionDigits: 2 })}
                </td>
                <td className="px-5 py-4 text-slate-600">{driver.epf_number ?? "—"}</td>
                <td className="px-5 py-4 text-slate-600">
                  {driver.employment_date ? format(new Date(driver.employment_date), "d MMM yyyy") : "—"}
                </td>
                <td className="px-5 py-4">
                  <Badge
                    className={
                      driver.status === "active"
                        ? "bg-green-100 text-green-700 border-0"
                        : "bg-slate-100 text-slate-500 border-0"
                    }
                  >
                    {driver.status}
                  </Badge>
                </td>
                <td className="px-5 py-4">
                  <EditDriverDialog driver={driver} />
                </td>
              </tr>
            ))}
            {(!drivers || drivers.length === 0) && (
              <tr>
                <td colSpan={8} className="text-center py-12 text-slate-400">
                  No drivers yet. Add your first driver to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
