import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { requireAdmin } from "@/lib/supabase/api-auth";

export async function POST(req: NextRequest) {
  const { error: authError } = await requireAdmin();
  if (authError) return authError;

  const supabase = await createAdminClient();
  const body = await req.json();

  const { full_name, ic_number, phone, monthly_salary, epf_number, employment_date, email, password } = body;

  // Create auth user with driver role
  const { data: authData, error: createUserError } = await supabase.auth.admin.createUser({
    email,
    password,
    user_metadata: { role: "driver", full_name },
    email_confirm: true,
  });

  if (createUserError || !authData.user) {
    return NextResponse.json({ error: createUserError?.message ?? "Failed to create user" }, { status: 400 });
  }

  const { error: dbError } = await supabase.from("drivers").insert({
    full_name,
    ic_number,
    phone: phone || null,
    monthly_salary: parseFloat(monthly_salary),
    epf_number: epf_number || null,
    employment_date: employment_date || null,
    status: "active",
    user_id: authData.user.id,
  });

  if (dbError) {
    // Roll back auth user if DB insert fails
    await supabase.auth.admin.deleteUser(authData.user.id);
    return NextResponse.json({ error: dbError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
