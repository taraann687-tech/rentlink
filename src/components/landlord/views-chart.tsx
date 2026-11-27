"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export type ViewsPoint = { label: string; views: number };

/**
 * Simple 14-day view trend for the landlord dashboard. Client-side chart on
 * data fetched server-side, so nothing sensitive leaks into the bundle.
 */
export function ViewsChart({ data, total }: { data: ViewsPoint[]; total: number }) {
  if (data.length === 0) return null;

  return (
    <div className="mt-4">
      <div className="flex items-baseline justify-between">
        <p className="text-[12px] font-semibold text-ink">
          {total.toLocaleString()} views in the last 14 days
        </p>
        <p className="text-[10.5px] text-slate-400">per day, all your listings</p>
      </div>
      <div className="mt-2 h-44">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 0, left: -22, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E6EDF2" vertical={false} />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 10, fill: "#64748B" }}
              tickLine={false}
              axisLine={false}
              interval="preserveStartEnd"
            />
            <YAxis tick={{ fontSize: 10, fill: "#64748B" }} tickLine={false} axisLine={false} allowDecimals={false} />
            <Tooltip
              cursor={{ fill: "#145C50", opacity: 0.06 }}
              formatter={(value) => [`${value} views`, ""]}
              contentStyle={{
                borderRadius: 12,
                border: "1px solid #E2E8F0",
                fontSize: 12,
                boxShadow: "0 6px 20px rgba(15, 23, 42, 0.08)",
              }}
            />
            <Bar dataKey="views" fill="#145C50" radius={[5, 5, 0, 0]} maxBarSize={26} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
