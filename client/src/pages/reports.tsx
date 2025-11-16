import { useQuery } from "@tanstack/react-query";
import { ExportPanel } from "@/components/export-panel";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileText, TrendingUp, AlertTriangle } from "lucide-react";
import type { TrackSection, InspectionHistory } from "@shared/schema";

export default function Reports() {
  const { data: sections = [] } = useQuery<TrackSection[]>({
    queryKey: ["/api/sections"],
  });

  const { data: inspections = [] } = useQuery<InspectionHistory[]>({
    queryKey: ["/api/inspections"],
  });

  const stats = {
    totalInspections: inspections.length,
    faultyRate: sections.length > 0
      ? ((sections.filter((s) => s.status === "faulty" || s.status === "critical").length / sections.length) * 100).toFixed(1)
      : "0",
    criticalSections: sections.filter((s) => s.status === "critical").length,
    recentInspections: inspections.filter((i) => {
      const hoursSince = (new Date().getTime() - new Date(i.timestamp).getTime()) / (1000 * 60 * 60);
      return hoursSince < 24;
    }).length,
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Reports & Export</h1>
        <p className="text-muted-foreground mt-1">
          Generate and download inspection reports
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Total Inspections
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.totalInspections}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.recentInspections} in last 24 hours
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Fault Rate
            </CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{stats.faultyRate}%</div>
            <p className="text-xs text-muted-foreground mt-1">
              Of all track sections
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">
              Critical Alerts
            </CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600 dark:text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-600 dark:text-red-500">
              {stats.criticalSections}
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              Requires immediate attention
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <ExportPanel sections={sections} inspections={inspections} />

        <Card>
          <CardHeader>
            <CardTitle>Report Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold text-sm mb-2">CSV Export Includes:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Section ID and name</li>
                <li>Current status</li>
                <li>GPS coordinates</li>
                <li>Last inspector and inspection time</li>
                <li>Fault count and critical fault count</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-2">Text Report Includes:</h4>
              <ul className="text-sm text-muted-foreground space-y-1 list-disc list-inside">
                <li>Formatted summary of all sections</li>
                <li>Detailed inspection information</li>
                <li>Easy-to-read text format</li>
                <li>Suitable for printing and archiving</li>
              </ul>
            </div>

            <div className="pt-4 border-t border-border">
              <p className="text-xs text-muted-foreground">
                Reports are generated in real-time based on the current database state.
                For historical data, please export regularly and maintain an archive.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
