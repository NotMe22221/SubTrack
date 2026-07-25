"use client";

import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { formatCurrency } from "@/lib/calculations";

const colors = [
  "var(--chart-1)",
  "var(--chart-2)",
  "var(--chart-3)",
  "var(--chart-4)",
  "var(--chart-5)",
  "color-mix(in oklab, var(--chart-1) 55%, var(--chart-2))",
];

interface CategoryDonutChartProps {
  data: Array<{ category: string; total: number }>;
}

interface DonutTooltipProps {
  active?: boolean;
  payload?: Array<{ value?: number; name?: string }>;
}

function DonutTooltip({ active, payload }: DonutTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border bg-popover px-3 py-2 text-xs shadow-lg">
      <p className="text-muted-foreground">{payload[0]?.name}</p>
      <p className="metric-number mt-1 font-semibold">
        {formatCurrency(payload[0]?.value ?? 0)} / month
      </p>
    </div>
  );
}

export function CategoryDonutChart({ data }: CategoryDonutChartProps) {
  return (
    <div className="h-64 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="total"
            nameKey="category"
            innerRadius={68}
            outerRadius={100}
            paddingAngle={2}
            stroke="var(--card)"
            strokeWidth={3}
          >
            {data.map((item, index) => (
              <Cell key={item.category} fill={colors[index % colors.length]} />
            ))}
          </Pie>
          <Tooltip content={<DonutTooltip />} />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

export { colors as categoryChartColors };
