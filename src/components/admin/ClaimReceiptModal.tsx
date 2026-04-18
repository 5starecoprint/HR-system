"use client";

import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ImageIcon } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export default function ClaimReceiptModal({ url }: { url: string }) {
  const [signedUrl, setSignedUrl] = useState<string | null>(null);
  const [open, setOpen] = useState(false);

  async function handleOpen() {
    if (!signedUrl) {
      const supabase = createClient();
      const { data } = await supabase.storage
        .from("receipts")
        .createSignedUrl(url, 60);
      setSignedUrl(data?.signedUrl ?? null);
    }
    setOpen(true);
  }

  return (
    <>
      <Button variant="ghost" size="sm" className="h-7 gap-1.5 text-blue-600 text-xs" onClick={handleOpen}>
        <ImageIcon className="w-3.5 h-3.5" />
        View
      </Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          {signedUrl ? (
            <img src={signedUrl} alt="Receipt" className="w-full rounded-lg object-contain max-h-[70vh]" />
          ) : (
            <div className="text-center py-8 text-slate-400">Loading receipt…</div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
