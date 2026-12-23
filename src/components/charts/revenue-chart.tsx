"use client";

import { EvilAreaChart } from "./evil/area-chart";
import type { ChartConfig } from "./evil/recharts-chart";
import { sampleRevenue } from "@/config/sample-data";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
// Illustrative sample values only (see config/sample-data.ts).
const data = sampleRevenue.map((v, i) => ({ month: MONTHS[i], revenue: v }));

const config = {
  revenue: { label: "Revenue (₹ thousand, sample)", colors: { light: ["#ED2830"], dark: ["#ED2830"] } },
} satisfies ChartConfig;

/** Illustrative revenue chart for the product preview, built with the EvilCharts area chart. */
export default function RevenueChart() {
  return (
    <EvilAreaChart data={data} config={config} xDataKey="month" curveType="monotone" className="h-36 w-full">
      <EvilAreaChart.Grid />
      <EvilAreaChart.XAxis dataKey="month" interval="preserveStartEnd" minTickGap={4} />
      <EvilAreaChart.Tooltip />
      <EvilAreaChart.Area dataKey="revenue" variant="gradient" strokeVariant="solid" strokeWidth={2}>
        <EvilAreaChart.ActiveDot variant="default" />
      </EvilAreaChart.Area>
    </EvilAreaChart>
  );
}
