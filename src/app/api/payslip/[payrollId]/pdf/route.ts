import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { renderToBuffer } from "@react-pdf/renderer";
import { createElement } from "react";
import PayslipDocument from "@/components/shared/PayslipDocument";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ payrollId: string }> }
) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { payrollId } = await params;

  const { data: payroll, error } = await supabase
    .from("payroll")
    .select("*, drivers(*)")
    .eq("id", payrollId)
    .single();

  if (error || !payroll) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const payrollData = payroll as any;

  // Drivers can only download their own payslip
  const role = user.user_metadata?.role;
  if (role === "driver") {
    const { data: driver } = await supabase
      .from("drivers")
      .select("id")
      .eq("user_id", user.id)
      .single();
    if (!driver || (driver as any).id !== payrollData.driver_id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  // PayslipDocument is a React PDF document component; cast is needed because
  // renderToBuffer expects DocumentProps but we wrap it in createElement
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const element = createElement(PayslipDocument as any, { payroll: payrollData }) as any;
  const buffer = await renderToBuffer(element);

  // Convert Node.js Buffer to Uint8Array for NextResponse
  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="payslip.pdf"`,
    },
  });
}
