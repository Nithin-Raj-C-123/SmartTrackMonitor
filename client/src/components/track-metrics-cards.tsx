import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle2, AlertCircle, AlertTriangle, LayoutGrid } from "lucide-react";
import type { TrackSection } from "@shared/schema";

interface TrackMetricsCardsProps {
  sections: TrackSection[];
}

export function TrackMetricsCards({ sections }: TrackMetricsCardsProps) {
  const totalSections = sections.length;
  const safeSections = sections.filter((s) => s.status === "safe").length;
  const faultySections = sections.filter((s) => s.status === "faulty").length;
  const criticalSections = sections.filter((s) => s.status === "critical").length;

  const metrics = [
    {
      title: "Total Sections",
      value: totalSections,
      icon: LayoutGrid,
      color: "text-primary",
      bgColor: "bg-primary/10",
      testId: "metric-total",
    },
    {
      title: "Safe Sections",
      value: safeSections,
      icon: CheckCircle2,
      color: "text-green-600 dark:text-green-500",
      bgColor: "bg-green-100 dark:bg-green-900/20",
      testId: "metric-safe",
    },
    {
      title: "Faulty Sections",
      value: faultySections,
      icon: AlertCircle,
      color: "text-yellow-600 dark:text-yellow-500",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
      testId: "metric-faulty",
    },
    {
      title: "Critical Sections",
      value: criticalSections,
      icon: AlertTriangle,
      color: "text-red-600 dark:text-red-500",
      bgColor: "bg-red-100 dark:bg-red-900/20",
      testId: "metric-critical",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((metric) => (
        <Card key={metric.title} className="hover-elevate">
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              {metric.title}
            </CardTitle>
            <div className={`flex h-9 w-9 items-center justify-center rounded-md ${metric.bgColor}`}>
              <metric.icon className={`h-5 w-5 ${metric.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold" data-testid={metric.testId}>
              {metric.value}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {metric.title === "Total Sections"
                ? "Monitored sections"
                : `${((metric.value / totalSections) * 100 || 0).toFixed(1)}% of total`}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
