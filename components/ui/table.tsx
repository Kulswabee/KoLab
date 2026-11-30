import * as React from "react";
import { cn } from "@/lib/utils";

/** Wide tables scroll inside their card instead of stretching the page. */
export function TableBox({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("-mx-2 overflow-x-auto px-2", className)}>{children}</div>;
}

export function Table({ className, ...props }: React.TableHTMLAttributes<HTMLTableElement>) {
  return <table className={cn("w-full min-w-[420px] border-collapse", className)} {...props} />;
}

export function Th({ className, ...props }: React.ThHTMLAttributes<HTMLTableCellElement>) {
  return (
    <th
      className={cn("label-xs border-b border-border px-2.5 py-2 text-left", className)}
      {...props}
    />
  );
}

export function Td({ className, ...props }: React.TdHTMLAttributes<HTMLTableCellElement>) {
  return (
    <td className={cn("border-b border-border px-2.5 py-3 align-top text-[15px]", className)} {...props} />
  );
}
