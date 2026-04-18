import { createClient } from "@/lib/supabase/server";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import ClaimActions from "@/components/admin/ClaimActions";
import ClaimReceiptModal from "@/components/admin/ClaimReceiptModal";
import type { Claim, Driver } from "@/lib/types";

type ClaimWithDriver = Claim & { drivers: Pick<Driver, "full_name"> | null };

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-100 text-amber-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};

const TYPE_LABEL: Record<string, string> = {
  fuel: "Fuel",
  toll: "Toll",
  parking: "Parking",
  outstation: "Outstation",
};

export default async function ClaimsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; month?: string }>;
}) {
  const supabase = await createClient();
  const params = await searchParams;
  const statusFilter = params.status ?? "pending";
  const monthFilter = params.month;

  let query = supabase
    .from("claims")
    .select("*, drivers(full_name)")
    .order("submitted_at", { ascending: false });

  if (statusFilter !== "all") query = query.eq("status", statusFilter);
  if (monthFilter) query = query.eq("claim_month", monthFilter + "-01");

  const { data: claimsRaw } = await query.limit(100);
  const claims = claimsRaw as ClaimWithDriver[] | null;

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Claims</h1>
          <p className="text-slate-500 mt-1">Review and approve driver allowance claims</p>
        </div>
      </div>

      {/* Filter tabs */}
      <div className="flex gap-2 mb-6">
        {["pending", "approved", "rejected", "all"].map((s) => (
          <a
            key={s}
            href={`/admin/claims?status=${s}${monthFilter ? `&month=${monthFilter}` : ""}`}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors capitalize ${
              statusFilter === s
                ? "bg-blue-600 text-white"
                : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
            }`}
          >
            {s}
          </a>
        ))}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50">
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Driver</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Type</th>
              <th className="text-right px-5 py-3.5 font-medium text-slate-600">Amount</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Month</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Description</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Receipt</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Status</th>
              <th className="text-left px-5 py-3.5 font-medium text-slate-600">Submitted</th>
              <th className="px-5 py-3.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {claims?.map((claim) => (
              <tr key={claim.id} className="hover:bg-slate-50 transition-colors">
                <td className="px-5 py-4 font-medium text-slate-900">
                  {claim.drivers?.full_name}
                </td>
                <td className="px-5 py-4 text-slate-600">
                  {TYPE_LABEL[claim.type] ?? claim.type}
                </td>
                <td className="px-5 py-4 text-right font-medium">
                  RM {Number(claim.amount).toFixed(2)}
                </td>
                <td className="px-5 py-4 text-slate-600">
                  {format(new Date(claim.claim_month), "MMM yyyy")}
                </td>
                <td className="px-5 py-4 text-slate-500 max-w-xs truncate">
                  {claim.description ?? "—"}
                </td>
                <td className="px-5 py-4">
                  {claim.receipt_url ? (
                    <ClaimReceiptModal url={claim.receipt_url} />
                  ) : (
                    <span className="text-slate-300 text-xs">No receipt</span>
                  )}
                </td>
                <td className="px-5 py-4">
                  <Badge className={`${STATUS_BADGE[claim.status] ?? ""} border-0 capitalize text-xs`}>
                    {claim.status}
                  </Badge>
                </td>
                <td className="px-5 py-4 text-slate-400 text-xs">
                  {format(new Date(claim.submitted_at), "d MMM, HH:mm")}
                </td>
                <td className="px-5 py-4">
                  {claim.status === "pending" && <ClaimActions claimId={claim.id} />}
                </td>
              </tr>
            ))}
            {(!claims || claims.length === 0) && (
              <tr>
                <td colSpan={9} className="text-center py-12 text-slate-400">
                  No {statusFilter !== "all" ? statusFilter : ""} claims found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
