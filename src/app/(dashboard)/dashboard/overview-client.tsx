"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Globe,
  Inbox,
  Users,
  Workflow,
  ArrowRight,
  Sparkles,
  ExternalLink,
} from "lucide-react";
import { siteUrl } from "@/lib/domains";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};
const item = {
  hidden: { opacity: 0, y: 16 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function OverviewClient({
  businessName,
  slug,
  hasDraft,
  isPublished,
  unreadCount,
  contactCount,
  automationCount,
  recent,
}: {
  businessName: string;
  slug: string;
  hasDraft: boolean;
  isPublished: boolean;
  unreadCount: number;
  contactCount: number;
  automationCount: number;
  recent: {
    id: string;
    name: string;
    message: string;
    read: boolean;
    created_at: string;
  }[];
}) {
  const stats = [
    {
      label: "Website",
      value: isPublished ? "Live" : hasDraft ? "Draft" : "Not started",
      icon: Globe,
      href: "/dashboard/builder",
      accent: isPublished ? "text-emerald-600" : "text-amber-500",
    },
    {
      label: "Unread enquiries",
      value: String(unreadCount),
      icon: Inbox,
      href: "/dashboard/forms",
      accent: unreadCount > 0 ? "text-indigo-500" : "text-muted-foreground",
    },
    {
      label: "Contacts",
      value: String(contactCount),
      icon: Users,
      href: "/dashboard/contacts",
      accent: "text-sky-500",
    },
    {
      label: "Active automations",
      value: String(automationCount),
      icon: Workflow,
      href: "/dashboard/automations",
      accent: "text-violet-500",
    },
  ];

  return (
    <div className="mx-auto max-w-5xl px-8 py-8">
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="space-y-8"
      >
        <motion.div variants={item} className="flex items-end justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">
              Welcome back 👋
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Here&apos;s what&apos;s happening at {businessName}.
            </p>
          </div>
          {isPublished && (
            <Button
              variant="outline"
              size="sm"
              render={
                <a href={siteUrl(slug)} target="_blank" rel="noreferrer" />
              }
            >
              <ExternalLink className="size-4" /> View live site
            </Button>
          )}
        </motion.div>

        {/* Setup nudge until the site is live */}
        {!isPublished && (
          <motion.div
            variants={item}
            className="relative overflow-hidden rounded-3xl border border-white/70 bg-gradient-to-br from-indigo-100/80 to-pink-100/60 p-6 shadow-[0_20px_45px_-25px_rgba(30,42,90,0.25)]"
          >
            <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 font-semibold">
                  <Sparkles className="size-4 text-indigo-500" />
                  {hasDraft
                    ? "Your website draft is waiting"
                    : "Let AI build your website"}
                </h2>
                <p className="mt-1 max-w-md text-sm text-muted-foreground">
                  {hasDraft
                    ? "Finish editing and hit publish to go live on your Ember address."
                    : "Describe your business once — get a complete, animated website in under a minute."}
                </p>
              </div>
              <Button render={<Link href="/dashboard/builder" />}>
                {hasDraft ? "Continue editing" : "Generate my site"}
                <ArrowRight className="size-4" />
              </Button>
            </div>
          </motion.div>
        )}

        <motion.div
          variants={item}
          className="grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {stats.map((stat) => (
            <Link
              key={stat.label}
              href={stat.href}
              className="group rounded-2xl border border-white/70 bg-white/80 p-5 shadow-[0_16px_36px_-24px_rgba(30,42,90,0.3)] transition-shadow hover:shadow-[0_24px_48px_-24px_rgba(30,42,90,0.4)]"
            >
              <div className="flex items-center justify-between">
                <stat.icon className={`size-4 ${stat.accent}`} />
                <ArrowRight className="size-3.5 text-muted-foreground/0 transition-all group-hover:translate-x-0.5 group-hover:text-muted-foreground" />
              </div>
              <p className="mt-3 text-2xl font-bold tracking-tight">
                {stat.value}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {stat.label}
              </p>
            </Link>
          ))}
        </motion.div>

        <motion.div variants={item}>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-muted-foreground">
              Latest enquiries
            </h2>
            <Link
              href="/dashboard/forms"
              className="text-xs text-muted-foreground transition-colors hover:text-foreground"
            >
              View all →
            </Link>
          </div>
          {recent.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-5 py-10 text-center text-sm text-muted-foreground">
              No enquiries yet — they&apos;ll show up the moment someone
              submits your contact form.
            </div>
          ) : (
            <div className="space-y-2">
              {recent.map((entry) => (
                <Link
                  key={entry.id}
                  href="/dashboard/forms"
                  className="flex items-center gap-3 rounded-2xl border border-white/70 bg-white/80 px-4 py-3 shadow-[0_12px_28px_-20px_rgba(30,42,90,0.3)] transition-shadow hover:shadow-[0_18px_36px_-20px_rgba(30,42,90,0.4)]"
                >
                  {!entry.read && (
                    <span className="size-2 shrink-0 rounded-full bg-indigo-400" />
                  )}
                  <span className="shrink-0 text-sm font-medium">
                    {entry.name}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-muted-foreground">
                    {entry.message}
                  </span>
                  <Badge variant="outline" className="shrink-0 text-[10px]">
                    {new Date(entry.created_at).toLocaleDateString(undefined, {
                      day: "numeric",
                      month: "short",
                    })}
                  </Badge>
                </Link>
              ))}
            </div>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
}
