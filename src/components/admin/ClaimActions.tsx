"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Check, X } from "lucide-react";
import { toast } from "sonner";

export default function ClaimActions({ claimId }: { claimId: string }) {
  const [loading, setLoading] = useState<"approve" | "reject" | null>(null);
  const router = useRouter();

  async function action(type: "approve" | "reject") {
    setLoading(type);
    const res = await fetch(`/api/claims/${claimId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: type === "approve" ? "approved" : "rejected" }),
    });
    if (res.ok) {
      toast.success(type === "approve" ? "Claim approved" : "Claim rejected");
      router.refresh();
    } else {
      toast.error("Failed to update claim");
    }
    setLoading(null);
  }

  return (
    <div className="flex gap-1.5">
      <Button
        size="sm"
        className="h-7 gap-1 bg-green-600 hover:bg-green-500 text-white text-xs"
        onClick={() => action("approve")}
        disabled={!!loading}
      >
        <Check className="w-3 h-3" />
        {loading === "approve" ? "…" : "Approve"}
      </Button>
      <Button
        size="sm"
        variant="outline"
        className="h-7 gap-1 text-red-600 border-red-200 hover:bg-red-50 text-xs"
        onClick={() => action("reject")}
        disabled={!!loading}
      >
        <X className="w-3 h-3" />
        {loading === "reject" ? "…" : "Reject"}
      </Button>
    </div>
  );
}
