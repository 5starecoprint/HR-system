import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/api-auth";

export async function POST(req: NextRequest) {
  const { error: authError } = await requireAdmin();
  if (authError) return authError;

  const supabase = await createClient();
  const { rows } = await req.json();

  if (!Array.isArray(rows) || rows.length === 0) {
    return NextResponse.json({ error: "No valid rows" }, { status: 400 });
  }

  const records = rows.map((r: any) => ({
    driver_id: r.driver_id,
    date: r.date,
    clock_in: r.clock_in ? `${r.date}T${r.clock_in.includes("T") ? r.clock_in.split("T")[1] : r.clock_in}` : null,
    clock_out: r.clock_out ? `${r.date}T${r.clock_out.includes("T") ? r.clock_out.split("T")[1] : r.clock_out}` : null,
    hours_worked: r.hours_worked,
    ot_hours: r.ot_hours,
    day_type: r.day_type,
  }));

  const { error, count } = await supabase
    .from("attendance")
    .upsert(records, { onConflict: "driver_id,date", ignoreDuplicates: false })
    .select();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ imported: records.length });
}
