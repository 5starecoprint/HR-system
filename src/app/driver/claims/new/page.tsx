"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Camera, Upload, X, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import Link from "next/link";

const CLAIM_TYPES = [
  { value: "fuel", label: "Fuel / Petrol" },
  { value: "toll", label: "Toll" },
  { value: "parking", label: "Parking" },
  { value: "outstation", label: "Outstation / Overnight" },
];

export default function SubmitClaimPage() {
  const router = useRouter();
  const supabase = createClient();
  const fileRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    type: "",
    amount: "",
    description: "",
    claim_month: format(new Date(), "yyyy-MM"),
  });
  const [receipt, setReceipt] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setReceipt(file);
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.type) {
      toast.error("Please select a claim type");
      return;
    }
    setLoading(true);

    const { data: { user } } = await supabase.auth.getUser();
    const { data: driver } = await supabase
      .from("drivers")
      .select("id")
      .eq("user_id", user!.id)
      .single();

    let receiptUrl: string | null = null;

    if (receipt) {
      const ext = receipt.name.split(".").pop();
      const path = `${driver!.id}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("receipts")
        .upload(path, receipt);
      if (uploadError) {
        toast.error("Failed to upload receipt");
        setLoading(false);
        return;
      }
      receiptUrl = path;
    }

    const { error } = await supabase.from("claims").insert({
      driver_id: driver!.id,
      claim_month: form.claim_month + "-01",
      type: form.type as any,
      amount: parseFloat(form.amount),
      description: form.description || null,
      receipt_url: receiptUrl,
      status: "pending",
      submitted_at: new Date().toISOString(),
    });

    if (error) {
      toast.error("Failed to submit claim");
    } else {
      toast.success("Claim submitted successfully!");
      router.push("/driver/claims");
    }
    setLoading(false);
  }

  return (
    <div className="p-5">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/driver/claims" className="w-9 h-9 rounded-lg border border-slate-200 flex items-center justify-center">
          <ArrowLeft className="w-4 h-4 text-slate-600" />
        </Link>
        <h1 className="text-xl font-bold text-slate-900">Submit Claim</h1>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="space-y-2">
          <Label>Claim Type</Label>
          <Select value={form.type} onValueChange={(v) => setForm((f) => ({ ...f, type: v ?? "" }))}>
            <SelectTrigger className="h-12">
              <SelectValue placeholder="Select type…" />
            </SelectTrigger>
            <SelectContent>
              {CLAIM_TYPES.map((t) => (
                <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Amount (RM)</Label>
          <Input
            type="number"
            min="0.01"
            step="0.01"
            required
            className="h-12 text-lg"
            placeholder="0.00"
            value={form.amount}
            onChange={(e) => setForm((f) => ({ ...f, amount: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label>Claim Month</Label>
          <Input
            type="month"
            className="h-12"
            value={form.claim_month}
            onChange={(e) => setForm((f) => ({ ...f, claim_month: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label>Description (optional)</Label>
          <Textarea
            placeholder="e.g. Fuel for Johor delivery run, 12 Apr"
            rows={3}
            value={form.description}
            onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
          />
        </div>

        <div className="space-y-2">
          <Label>Receipt Photo (optional)</Label>
          {preview ? (
            <div className="relative">
              <img src={preview} alt="Receipt" className="w-full rounded-xl object-cover max-h-48" />
              <button
                type="button"
                className="absolute top-2 right-2 w-7 h-7 bg-white rounded-full shadow flex items-center justify-center"
                onClick={() => { setReceipt(null); setPreview(null); }}
              >
                <X className="w-4 h-4 text-slate-600" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-slate-200 rounded-xl p-8 flex flex-col items-center gap-2 text-slate-400 hover:border-blue-400 hover:bg-blue-50 transition-colors"
            >
              <Camera className="w-8 h-8" />
              <span className="text-sm">Take or upload receipt photo</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleFile}
          />
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full h-12 bg-blue-600 hover:bg-blue-500 text-white text-base font-medium"
        >
          {loading ? "Submitting…" : "Submit Claim"}
        </Button>
      </form>
    </div>
  );
}
