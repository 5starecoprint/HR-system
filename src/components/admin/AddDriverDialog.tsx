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
import { Plus } from "lucide-react";
import { toast } from "sonner";

export default function AddDriverDialog() {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const [form, setForm] = useState({
    full_name: "",
    ic_number: "",
    phone: "",
    monthly_salary: "",
    epf_number: "",
    employment_date: "",
    email: "",
    password: "",
  });

  function update(field: string, value: string) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/drivers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });

    const data = await res.json();

    if (!res.ok) {
      toast.error(data.error ?? "Failed to add driver");
    } else {
      toast.success(`${form.full_name} added successfully`);
      setOpen(false);
      setForm({
        full_name: "", ic_number: "", phone: "", monthly_salary: "",
        epf_number: "", employment_date: "", email: "", password: "",
      });
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <>
      <Button className="gap-2 bg-blue-600 hover:bg-blue-500" onClick={() => setOpen(true)}>
        <Plus className="w-4 h-4" /> Add Driver
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New Driver</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 space-y-1.5">
              <Label>Full Name</Label>
              <Input required value={form.full_name} onChange={(e) => update("full_name", e.target.value)} placeholder="Ahmad bin Yusof" />
            </div>
            <div className="space-y-1.5">
              <Label>IC Number</Label>
              <Input required value={form.ic_number} onChange={(e) => update("ic_number", e.target.value)} placeholder="880101-14-1234" />
            </div>
            <div className="space-y-1.5">
              <Label>Phone</Label>
              <Input value={form.phone} onChange={(e) => update("phone", e.target.value)} placeholder="011-12345678" />
            </div>
            <div className="space-y-1.5">
              <Label>Monthly Salary (RM)</Label>
              <Input required type="number" min="0" step="0.01" value={form.monthly_salary} onChange={(e) => update("monthly_salary", e.target.value)} placeholder="2500.00" />
            </div>
            <div className="space-y-1.5">
              <Label>EPF Number</Label>
              <Input value={form.epf_number} onChange={(e) => update("epf_number", e.target.value)} placeholder="EPF-XXXXXXXX" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Employment Date</Label>
              <Input type="date" value={form.employment_date} onChange={(e) => update("employment_date", e.target.value)} />
            </div>
            <div className="col-span-2 border-t pt-3">
              <p className="text-xs text-slate-500 mb-3">Login credentials for driver app</p>
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Email</Label>
              <Input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} placeholder="driver@company.com" />
            </div>
            <div className="col-span-2 space-y-1.5">
              <Label>Temporary Password</Label>
              <Input required type="password" value={form.password} onChange={(e) => update("password", e.target.value)} placeholder="Min 6 characters" minLength={6} />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading} className="flex-1 bg-blue-600 hover:bg-blue-500">
              {loading ? "Adding…" : "Add Driver"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
    </>
  );
}
