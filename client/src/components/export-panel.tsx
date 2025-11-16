import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Download, FileText, FileSpreadsheet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { exportToCSV, exportToText, downloadFile } from "@/lib/export-utils";
import type { TrackSection, InspectionHistory } from "@shared/schema";

interface ExportPanelProps {
  sections: TrackSection[];
  inspections: InspectionHistory[];
}

export function ExportPanel({ sections, inspections }: ExportPanelProps) {
  const [format, setFormat] = useState<"csv" | "text">("csv");
  const [includeOnlyFaulty, setIncludeOnlyFaulty] = useState(false);
  const { toast } = useToast();

  const handleExport = () => {
    const filteredSections = includeOnlyFaulty
      ? sections.filter((s) => s.status === "faulty" || s.status === "critical")
      : sections;

    const filteredInspections = includeOnlyFaulty
      ? inspections.filter((i) => {
          const section = sections.find((s) => s.id === i.sectionId);
          return section && (section.status === "faulty" || section.status === "critical");
        })
      : inspections;

    if (filteredSections.length === 0) {
      toast({
        title: "No Data",
        description: "No sections match the export criteria",
        variant: "destructive",
      });
      return;
    }

    const timestamp = new Date().toISOString().split("T")[0];

    if (format === "csv") {
      const content = exportToCSV(filteredSections, filteredInspections);
      downloadFile(content, `railway-inspection-${timestamp}.csv`, "text/csv");
    } else {
      const content = exportToText(filteredSections, filteredInspections);
      downloadFile(content, `railway-inspection-${timestamp}.txt`, "text/plain");
    }

    toast({
      title: "Export Successful",
      description: `Downloaded ${filteredSections.length} sections as ${format.toUpperCase()}`,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Export Report</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="space-y-3">
          <Label className="text-sm font-medium">Select Format</Label>
          <RadioGroup value={format} onValueChange={(v) => setFormat(v as "csv" | "text")}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="csv" id="csv" data-testid="radio-csv" />
              <Label htmlFor="csv" className="flex items-center gap-2 cursor-pointer">
                <FileSpreadsheet className="h-4 w-4" />
                CSV (Comma-Separated Values)
              </Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="text" id="text" data-testid="radio-text" />
              <Label htmlFor="text" className="flex items-center gap-2 cursor-pointer">
                <FileText className="h-4 w-4" />
                Text Report
              </Label>
            </div>
          </RadioGroup>
        </div>

        <div className="space-y-3">
          <Label className="text-sm font-medium">Filter Options</Label>
          <div className="flex items-center space-x-2">
            <Checkbox
              id="faulty-only"
              checked={includeOnlyFaulty}
              onCheckedChange={(checked) => setIncludeOnlyFaulty(checked as boolean)}
              data-testid="checkbox-faulty-only"
            />
            <Label htmlFor="faulty-only" className="cursor-pointer">
              Include only faulty and critical sections
            </Label>
          </div>
        </div>

        <div className="pt-4">
          <Button onClick={handleExport} className="w-full" data-testid="button-export">
            <Download className="h-4 w-4 mr-2" />
            Download Report
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">
          <p>
            <strong>Total sections:</strong> {sections.length}
          </p>
          <p>
            <strong>Total inspections:</strong> {inspections.length}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
