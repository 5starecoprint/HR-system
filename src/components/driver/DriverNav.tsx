"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Home, Clock, FileText, Receipt, LogOut } from "lucide-react";
import { cn } from "@/lib/utils";

const nav = [
  { href: "/driver", label: "Home", icon: Home },
  { href: "/driver/attendance", label: "Attendance", icon: Clock },
  { href: "/driver/claims", label: "Claims", icon: FileText },
  { href: "/driver/payslip", label: "Payslip", icon: Receipt },
];

export default function DriverNav({ driverName }: { driverName: string }) {
  const pathname = usePathname();
  const router = useRouter();
  const supabase = createClient();

  async function handleLogout() {
    await supabase.auth.signOut();
    router.push("/login");
    router.refresh();
  }

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md bg-white border-t border-slate-200 px-2 pb-safe">
      <div className="flex items-center justify-around py-2">
        {nav.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== "/driver" && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-0.5 px-4 py-2 rounded-lg transition-colors",
                active ? "text-blue-600" : "text-slate-400"
              )}
            >
              <Icon className="w-5 h-5" />
              <span className="text-xs">{label}</span>
            </Link>
          );
        })}
        <button
          onClick={handleLogout}
          className="flex flex-col items-center gap-0.5 px-4 py-2 rounded-lg text-slate-400 transition-colors"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-xs">Logout</span>
        </button>
      </div>
    </nav>
  );
}
