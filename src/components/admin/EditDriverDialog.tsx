"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Pencil } from "lucide-react";
import { toast } from "sonner";
import type { Driver } from "@/lib/types";

export default function EditDriverDialog({ driver }: { driver: Driver }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: driver.full_name,
    ic_number: driver.ic_number,
    phone: driver.phone ?? "",
    monthly_salary: String(driver.monthly_salary),
    epf_number: driver.epf_number ?? "",
    employment_date: driver.employment_date ?? "",
    status: driver.status,
    bank_account_number: driver.bank_account_number ?? "",
    bank_name: driver.bank_name ?? "",
    emergency_contact_name: driver.emergency_contact_name ?? "",
    emergency_contact_phone: driver.emergency_contact_phone ?? "",
  });

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch(`/api/drivers/${driver.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();
    if (!res.ok) {
      toast.error(data.error ?? "Failed to update driver");
    } else {
      toast.success("Driver updated");
      setOpen(false);
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="h-8 w-8 p-0" onClick={() => setOpen(true)}>
        <Pencil className="w-3.5 h-3.5" />
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Driver</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Full Name</Label>
              <Input required value={form.full_name} onChange={(e) => update("full_name", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>IC Number</Label>
              <Input required value={form.ic_number} onChange={(e) => update("ic_number", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Monthly Salary (RM)</Label>
              <Input required type="number" min="0" step="0.01" value={form.monthly_salary} onChange={(e) => update("monthly_salary", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>EPF Number</Label>
              <Input value={form.epf_number} onChange={(e) => update("epf_number", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Employment Date</Label>
              <Input type="date" value={form.employment_date} onChange={(e) => update("employment_date", e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label>Status</Label>
              <Select value={form.status} onValueChange={(v) => update("status", v ?? "active")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="col-span-2 border-t pt-3">
              <p className="text-xs font-medium text-slate-700 mb-2">Bank Details</p>
            </div>
            <div className="space-y-1.5">
              <Label>Bank Name</Label>
              <Input value={form.bank_name} onChange={(e) => update("bank_name", e.target.value)} placeholder="Maybank" />
            </div>
            <div className="space-y-1.5">
              <Label>Account Number</Label>
              <Input value={form.bank_account_number} onChange={(e) => update("bank_account_number", e.target.value)} placeholder="1234567890" />
            </div>

            <div className="col-span-2 border-t pt-3">
              <p className="text-xs font-medium text-slate-700 mb-2">Emergency Contact</p>
            </div>
            <div className="space-y-1.5">
              <Label>Name</Label>
              <Input value={form.emergency_contact_name} onChange={(e) => update("emergency_contact_name", e.target.value)} placeholder="Siti binti Ahmad" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.emergency_contact_phone} onChange={(e) => update("emergency_contact_phone", e.target.value)} placeholder="012-3456789" />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-500">
              {loading ? "Saving…" : "Save Changes"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
