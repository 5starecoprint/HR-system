import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/api-auth";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { error: authError } = await requireAdmin();
  if (authError) return authError;

  const supabase = await createClient();
  const { id } = await params;
  const body = await req.json();

  const {
    full_name, ic_number, phone, monthly_salary, epf_number, employment_date, status,
    bank_account_number, bank_name, emergency_contact_name, emergency_contact_phone,
  } = body;

  const { error } = await supabase
    .from("drivers")
    .update({
      full_name,
      ic_number,
      phone: phone || null,
      monthly_salary: parseFloat(monthly_salary),
      epf_number: epf_number || null,
      employment_date: employment_date || null,
      status,
      bank_account_number: bank_account_number || null,
      bank_name: bank_name || null,
      emergency_contact_name: emergency_contact_name || null,
      emergency_contact_phone: emergency_contact_phone || null,
    })
    .eq("id", id);

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
