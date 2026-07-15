"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Globe,
  Inbox,
  Users,
  Workflow,
  Settings,
  ExternalLink,
  LogOut,
  Calendar,
  MessageCircle,
} from "lucide-react";
import { siteUrl } from "@/lib/domains";
import { logout } from "@/app/(auth)/actions";
import { Badge } from "@/components/ui/badge";

const NAV = [
  { href: "/dashboard", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/dashboard/builder", label: "Website", icon: Globe },
  { href: "/dashboard/forms", label: "Form inbox", icon: Inbox },
  { href: "/dashboard/contacts", label: "Contacts", icon: Users },
  { href: "/dashboard/automations", label: "Automations", icon: Workflow },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

const COMING_SOON = [
  { label: "Bookings", icon: Calendar },
  { label: "WhatsApp agent", icon: MessageCircle },
];

export function DashboardSidebar({
  businessName,
  slug,
  isPublished,
}: {
  businessName: string;
  slug: string;
  isPublished: boolean;
}) {
  const pathname = usePathname();

  return (
    <aside className="sticky top-0 flex h-screen w-60 shrink-0 flex-col border-r border-border bg-white/60 backdrop-blur-sm">
      <div className="border-b border-border px-5 py-4">
        <Link
          href="/dashboard"
          className="text-lg font-extrabold lowercase tracking-tight text-foreground"
        >
          ember
        </Link>
        <p className="mt-1 truncate text-sm text-muted-foreground">
          {businessName}
        </p>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {NAV.map((item) => {
          const active = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium transition-colors ${
                active
                  ? "text-foreground"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {active && (
                <motion.span
                  layoutId="nav-active"
                  className="absolute inset-0 rounded-xl bg-accent ring-1 ring-border"
                  transition={{ type: "spring", stiffness: 400, damping: 32 }}
                />
              )}
              <item.icon className="relative size-4" />
              <span className="relative">{item.label}</span>
            </Link>
          );
        })}

        <div className="pt-4">
          <p className="px-3 pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground/60">
            Coming soon
          </p>
          {COMING_SOON.map((item) => (
            <div
              key={item.label}
              className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-muted-foreground/50"
            >
              <item.icon className="size-4" />
              <span>{item.label}</span>
              <Badge
                variant="outline"
                className="ml-auto border-border px-1.5 py-0 text-[10px] text-muted-foreground/60"
              >
                Soon
              </Badge>
            </div>
          ))}
        </div>
      </nav>

      <div className="space-y-1 border-t border-border p-3">
        {isPublished && (
          <a
            href={siteUrl(slug)}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ExternalLink className="size-4" />
            View live site
          </a>
        )}
        <form action={logout}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <LogOut className="size-4" />
            Log out
          </button>
        </form>
      </div>
    </aside>
  );
}
