"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus } from "lucide-react";
import { toast } from "sonner";
import { format } from "date-fns";
import { createClient } from "@/lib/supabase/client";
import type { PublicHoliday } from "@/lib/types";

const MALAYSIA_HOLIDAYS_2026 = [
  { date: "2026-01-01", name: "New Year's Day" },
  { date: "2026-01-29", name: "Chinese New Year" },
  { date: "2026-01-30", name: "Chinese New Year (2nd day)" },
  { date: "2026-03-21", name: "Awal Ramadan" },
  { date: "2026-04-20", name: "Hari Raya Aidilfitri" },
  { date: "2026-04-21", name: "Hari Raya Aidilfitri (2nd day)" },
  { date: "2026-05-01", name: "Labour Day" },
  { date: "2026-05-17", name: "Wesak Day" },
  { date: "2026-06-06", name: "Hari Raya Aidiladha" },
  { date: "2026-06-06", name: "Yang di-Pertuan Agong's Birthday" },
  { date: "2026-06-26", name: "Awal Muharram" },
  { date: "2026-08-31", name: "National Day (Merdeka)" },
  { date: "2026-09-16", name: "Malaysia Day" },
  { date: "2026-09-05", name: "Prophet Muhammad's Birthday" },
  { date: "2026-11-05", name: "Deepavali" },
  { date: "2026-12-25", name: "Christmas Day" },
];

export default function HolidayManager({ holidays, year }: { holidays: PublicHoliday[]; year: number }) {
  const [list, setList] = useState<PublicHoliday[]>(holidays);
  const [newDate, setNewDate] = useState("");
  const [newName, setNewName] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const supabase = createClient();

  async function addHoliday(e: React.FormEvent) {
    e.preventDefault();
    if (!newDate || !newName) return;
    setLoading(true);
    const { error } = await supabase
      .from("public_holidays")
      .upsert({ date: newDate, name: newName });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Holiday added");
      setList((l) => [...l, { date: newDate, name: newName }].sort((a, b) => a.date.localeCompare(b.date)));
      setNewDate("");
      setNewName("");
    }
    setLoading(false);
  }

  async function removeHoliday(date: string) {
    const { error } = await supabase.from("public_holidays").delete().eq("date", date);
    if (error) {
      toast.error(error.message);
    } else {
      setList((l) => l.filter((h) => h.date !== date));
    }
  }

  async function seedMalaysiaHolidays() {
    setLoading(true);
    const { error } = await supabase
      .from("public_holidays")
      .upsert(MALAYSIA_HOLIDAYS_2026, { ignoreDuplicates: true });
    if (error) {
      toast.error(error.message);
    } else {
      toast.success("Malaysia public holidays seeded for 2026");
      router.refresh();
    }
    setLoading(false);
  }

  return (
    <div className="space-y-4">
      {list.length === 0 && (
        <div className="text-center py-6 border border-dashed border-slate-200 rounded-lg">
          <p className="text-sm text-slate-400 mb-3">No holidays configured</p>
          <Button variant="outline" size="sm" onClick={seedMalaysiaHolidays} disabled={loading}>
            Seed Malaysia {year} Public Holidays
          </Button>
        </div>
      )}

      {list.length > 0 && (
        <div className="space-y-1.5 max-h-72 overflow-y-auto">
          {list.map((h) => (
            <div key={h.date} className="flex items-center justify-between py-2 px-3 rounded-lg hover:bg-slate-50 group">
              <div>
                <span className="font-medium text-sm text-slate-700">{h.name}</span>
                <span className="text-slate-400 text-xs ml-3">{format(new Date(h.date), "d MMMM yyyy")}</span>
              </div>
              <button
                onClick={() => removeHoliday(h.date)}
                className="w-7 h-7 rounded flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-colors opacity-0 group-hover:opacity-100"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <form onSubmit={addHoliday} className="flex gap-2 pt-2 border-t border-slate-100">
        <Input
          type="date"
          required
          value={newDate}
          onChange={(e) => setNewDate(e.target.value)}
          className="w-40"
        />
        <Input
          placeholder="Holiday name"
          required
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="flex-1"
        />
        <Button type="submit" disabled={loading} className="gap-1.5 bg-blue-600 hover:bg-blue-500 flex-shrink-0">
          <Plus className="w-4 h-4" /> Add
        </Button>
      </form>
    </div>
  );
}
