"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Badge } from "@/components/ui/badge";
import { Card, SectionLabel, Stat } from "@/components/ui/card";
import { Table, TableBox, Td, Th } from "@/components/ui/table";
import { EmptyState } from "@/components/ui/flower";
import { dashboardFor, kpiHint } from "@/lib/metrics";
import { useStore } from "@/lib/store";
import { compact, fmtDate, daysLeft } from "@/lib/time";
import type { Campaign } from "@/lib/types";

/** KPIs, a chart over time and a per-KOL table, all keyed to the campaign type. */
export function PerformanceDashboard({ campaign }: { campaign: Campaign }) {
  const db = useStore((s) => s.db);
  const live = campaign.stage === "tracking" || campaign.stage === "done";

  if (!live) {
    return (
      <EmptyState
        title="Results start after posting"
        text="The dashboard goes live once the clan adds their post links and tracking starts."
      />
    );
  }

  const data = dashboardFor(db, campaign);
  const remaining = daysLeft(campaign.end, db.now);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <SectionLabel>{campaign.type} campaign · whole clan</SectionLabel>
          <span className="text-[13px] text-text-muted">{kpiHint(campaign.type)}</span>
        </div>
        <Badge tone={campaign.stage === "done" ? "success" : "warning"}>
          {campaign.stage === "done"
            ? "Final results"
            : `${remaining} day${remaining === 1 ? "" : "s"} remaining · ends ${fmtDate(campaign.end)}`}
        </Badge>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.kpis.map((kpi) => (
          <Stat key={kpi.label} label={kpi.label} value={kpi.value} />
        ))}
      </div>

      <Card>
        <SectionLabel>{data.seriesLabel}</SectionLabel>
        <div className="h-[220px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.series} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="series" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--accent)" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="var(--accent)" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="var(--border)" vertical={false} />
              <XAxis
                dataKey="day"
                stroke="var(--text-muted)"
                tickLine={false}
                axisLine={{ stroke: "var(--border)" }}
                tick={{ fontSize: 11 }}
              />
              <YAxis
                stroke="var(--text-muted)"
                tickLine={false}
                axisLine={false}
                tick={{ fontSize: 11 }}
                tickFormatter={(v: number) => compact(v)}
                width={44}
              />
              <Tooltip
                contentStyle={{
                  background: "var(--surface-2)",
                  border: "1px solid var(--border)",
                  borderRadius: 12,
                  color: "var(--text)",
                  fontSize: 13,
                }}
                labelStyle={{ color: "var(--text-muted)" }}
                formatter={(v) => [compact(Number(v)), data.seriesLabel.replace(" per day", "")]}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--accent)"
                strokeWidth={2}
                fill="url(#series)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card>
        <SectionLabel>Per creator</SectionLabel>
        <TableBox>
          <Table>
            <thead>
              <tr>
                <Th>Creator</Th>
                <Th>{data.columns.a}</Th>
                <Th>{data.columns.b}</Th>
                <Th>{data.columns.c}</Th>
              </tr>
            </thead>
            <tbody>
              {data.rows.map((row) => (
                <tr key={row.name}>
                  <Td>
                    <strong>{row.name}</strong>
                    <br />
                    <span className="text-[13px] text-text-muted">{row.role}</span>
                  </Td>
                  <Td>{row.a}</Td>
                  <Td>{row.b}</Td>
                  <Td>{row.c}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        </TableBox>
      </Card>
    </div>
  );
}
