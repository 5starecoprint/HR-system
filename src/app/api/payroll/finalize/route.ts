import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/api-auth";

export async function POST(req: NextRequest) {
  const { error: authError } = await requireAdmin();
  if (authError) return authError;

  const supabase = await createClient();
  const { payMonth } = await req.json();

  const { error } = await supabase
    .from("payroll")
    .update({ status: "finalized", finalized_at: new Date().toISOString() })
    .eq("pay_month", payMonth)
    .eq("status", "draft");

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
