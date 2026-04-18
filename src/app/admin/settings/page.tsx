import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import HolidayManager from "@/components/admin/HolidayManager";

export default async function SettingsPage() {
  const supabase = await createClient();
  const currentYear = new Date().getFullYear();

  const { data: holidays } = await supabase
    .from("public_holidays")
    .select("*")
    .gte("date", `${currentYear}-01-01`)
    .lte("date", `${currentYear}-12-31`)
    .order("date");

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-slate-900">Settings</h1>
        <p className="text-slate-500 mt-1">Manage public holidays and company configuration</p>
      </div>

      <div className="max-w-2xl">
        <div className="bg-white rounded-xl border border-slate-200 p-6">
          <h2 className="font-semibold text-slate-800 mb-1">Public Holidays {currentYear}</h2>
          <p className="text-sm text-slate-500 mb-5">
            Holidays are used to calculate OT pay rates. Working on a public holiday earns 3× effective rate.
          </p>
          <HolidayManager holidays={holidays ?? []} year={currentYear} />
        </div>
      </div>
    </div>
  );
}
