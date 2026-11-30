"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bell, Settings } from "lucide-react";
import { Avatar } from "@/components/ui/avatar";
import { Logo } from "@/components/ui/logo";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { useMe } from "@/lib/hooks";
import { useStore } from "@/lib/store";

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={cn(
        "flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-sm font-semibold transition-colors duration-200",
        active ? "bg-accent-soft text-accent" : "text-text-muted hover:text-text",
      )}
    >
      {children}
    </Link>
  );
}

export function TopBar() {
  const path = usePathname();
  const me = useMe();
  const db = useStore((s) => s.db);
  if (!me.id) return null;

  // Offers, invites and selections all land in the creator's inbox.
  const waiting =
    me.role === "creator"
      ? db.campaigns.filter(
          (c) =>
            c.leadApps.some((a) => a.creatorId === me.id && a.status === "offered") ||
            c.candidates.some(
              (x) => x.creatorId === me.id && (x.status === "invited" || x.status === "selected"),
            ),
        ).length
      : 0;

  const links =
    me.role === "company"
      ? [
          { href: "/home", label: "Dashboard" },
          { href: "/campaigns/new", label: "Create campaign" },
        ]
      : me.role === "kolab"
        ? [
            { href: "/home", label: "Overview" },
            { href: "/admin", label: "Matching" },
            { href: "/admin/verification", label: "Verification" },
          ]
        : [
            { href: "/home", label: "Home" },
            { href: "/find-campaigns", label: "Lead" },
            { href: "/find-clans", label: "Join" },
            { href: "/inbox", label: waiting ? `Inbox (${waiting})` : "Inbox" },
            ...(me.campaign
              ? [{ href: `/campaigns/${me.campaign.id}`, label: "My campaign" }]
              : []),
            { href: `/profile/${me.id}`, label: "Profile" },
          ];

  const nav = (className: string) => (
    <nav className={className} aria-label="Main">
      {links.map((l) => (
        <NavLink key={l.href} href={l.href} active={path === l.href}>
          {l.label}
        </NavLink>
      ))}
    </nav>
  );

  return (
    // On a phone the links sit on their own scrollable row below the logo.
    <header className="flex flex-col border-b border-border px-4 py-1.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-2 sm:px-5 sm:py-2.5">
      <div className="flex w-full items-center gap-2 sm:flex-1">
        <Link href="/home" className="mr-2" aria-label="KoLab home">
          <Logo size={26} />
        </Link>

        {nav("hidden flex-wrap items-center gap-1 sm:flex")}

        <span className="flex-1" />

        <Link
          href="/notifications"
          aria-label={`Notifications${me.unread ? `, ${me.unread} unread` : ""}`}
          className={cn(
            "flex min-h-11 items-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors duration-200",
            path === "/notifications"
              ? "bg-accent-soft text-accent"
              : "text-text-muted hover:text-text",
          )}
        >
          <Bell className="size-[18px]" aria-hidden="true" />
          {me.unread > 0 ? <Badge tone="accent">{me.unread}</Badge> : null}
        </Link>

        <Link
          href="/settings"
          aria-label="Settings"
          className={cn(
            "flex min-h-11 items-center rounded-full px-3 transition-colors duration-200",
            path === "/settings" ? "bg-accent-soft text-accent" : "text-text-muted hover:text-text",
          )}
        >
          <Settings className="size-[18px]" aria-hidden="true" />
        </Link>

        <span className="flex items-center gap-2 pl-1">
          <Avatar
            initials={me.initials}
            color={me.color}
            size="sm"
            square={me.role !== "creator"}
          />
          <span className="hidden text-sm font-semibold sm:inline">{me.name}</span>
        </span>
      </div>

      {nav("-mx-1 flex items-center gap-1 overflow-x-auto px-1 pb-1 [&>*]:shrink-0 sm:hidden")}
    </header>
  );
}
