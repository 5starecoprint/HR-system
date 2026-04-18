import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DriverNav from "@/components/driver/DriverNav";

export default async function DriverLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user || user.user_metadata?.role !== "driver") redirect("/login");

  const { data: driver } = await supabase
    .from("drivers")
    .select("full_name")
    .eq("user_id", user.id)
    .single();

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col max-w-md mx-auto relative">
      <main className="flex-1 pb-20">{children}</main>
      <DriverNav driverName={driver?.full_name ?? ""} />
    </div>
  );
}
