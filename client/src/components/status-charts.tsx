import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import type { TrackSection } from "@shared/schema";

interface StatusChartsProps {
  sections: TrackSection[];
}

export function StatusCharts({ sections }: StatusChartsProps) {
  const statusCounts = {
    safe: sections.filter((s) => s.status === "safe").length,
    faulty: sections.filter((s) => s.status === "faulty").length,
    critical: sections.filter((s) => s.status === "critical").length,
  };

  const barData = [
    { name: "Safe", count: statusCounts.safe, fill: "#16a34a" },
    { name: "Faulty", count: statusCounts.faulty, fill: "#ca8a04" },
    { name: "Critical", count: statusCounts.critical, fill: "#dc2626" },
  ];

  const pieData = [
    { name: "Safe", value: statusCounts.safe, fill: "#16a34a" },
    { name: "Faulty", value: statusCounts.faulty, fill: "#ca8a04" },
    { name: "Critical", value: statusCounts.critical, fill: "#dc2626" },
  ].filter((item) => item.value > 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Status Distribution</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={barData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="name" className="text-xs" />
              <YAxis className="text-xs" />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Status Breakdown</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "6px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
