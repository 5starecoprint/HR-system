import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";

const STATUS_STYLE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const TYPE_LABEL: Record<string, string> = {
  fuel: "Fuel / Petrol",
  toll: "Toll",
  parking: "Parking",
  outstation: "Outstation",
};

export default async function DriverClaimsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  const { data: driver } = await supabase
    .from("drivers")
    .select("id")
    .eq("user_id", user!.id)
    .single();

  const { data: claims } = await supabase
    .from("claims")
    .select("*")
    .eq("driver_id", driver!.id)
    .order("submitted_at", { ascending: false })
    .limit(50);

  return (
    <div className="p-5">
      <div className="flex items-center justify-between mb-5">
        <h1 className="text-xl font-bold text-slate-900">My Claims</h1>
        <Link href="/driver/claims/new">
          <Button size="sm" className="gap-1.5 bg-blue-600 hover:bg-blue-500 h-9">
            <Plus className="w-4 h-4" /> New
          </Button>
        </Link>
      </div>

      <div className="space-y-2.5">
        {claims?.map((claim) => (
          <div key={claim.id} className="bg-white rounded-xl border border-slate-200 p-4">
            <div className="flex items-start justify-between mb-1.5">
              <div>
                <p className="font-medium text-slate-800">{TYPE_LABEL[claim.type] ?? claim.type}</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  {format(new Date(claim.claim_month), "MMMM yyyy")} ·{" "}
                  {format(new Date(claim.submitted_at), "d MMM, HH:mm")}
                </p>
              </div>
              <div className="text-right">
                <p className="font-bold text-slate-900">RM {Number(claim.amount).toFixed(2)}</p>
                <Badge className={`${STATUS_STYLE[claim.status] ?? ""} border-0 text-xs capitalize mt-1`}>
                  {claim.status}
                </Badge>
              </div>
            </div>
            {claim.description && (
              <p className="text-xs text-slate-500 mt-1.5">{claim.description}</p>
            )}
          </div>
        ))}
        {(!claims || claims.length === 0) && (
          <div className="text-center py-12 text-slate-400">
            <p className="mb-3">No claims submitted yet.</p>
            <Link href="/driver/claims/new">
              <Button variant="outline" size="sm">Submit your first claim</Button>
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
