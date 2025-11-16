import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";
import type { InspectionHistory } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface InspectionHistoryTableProps {
  inspections: InspectionHistory[];
  onViewSection?: (sectionId: string) => void;
}

export function InspectionHistoryTable({ inspections, onViewSection }: InspectionHistoryTableProps) {
  const statusConfig = {
    safe: { color: "text-green-600 dark:text-green-500", label: "Safe" },
    faulty: { color: "text-yellow-600 dark:text-yellow-500", label: "Faulty" },
    critical: { color: "text-red-600 dark:text-red-500", label: "Critical" },
  };

  if (inspections.length === 0) {
    return (
      <div className="text-center py-12 text-muted-foreground">
        <p>No inspection records found</p>
      </div>
    );
  }

  return (
    <div className="rounded-md border border-border overflow-hidden">
      <Table>
        <TableHeader className="bg-muted/50">
          <TableRow>
            <TableHead className="font-semibold">Section ID</TableHead>
            <TableHead className="font-semibold">Status</TableHead>
            <TableHead className="font-semibold">Inspector</TableHead>
            <TableHead className="font-semibold">Severity</TableHead>
            <TableHead className="font-semibold">Time</TableHead>
            <TableHead className="font-semibold">Location</TableHead>
            <TableHead className="font-semibold">Notes</TableHead>
            <TableHead className="font-semibold text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {inspections.map((inspection, index) => (
            <TableRow key={inspection.id} data-testid={`inspection-row-${index}`}>
              <TableCell className="font-mono text-xs">
                {inspection.sectionId.substring(0, 8)}...
              </TableCell>
              <TableCell>
                <Badge
                  variant="outline"
                  className={`${
                    statusConfig[inspection.status as keyof typeof statusConfig].color
                  } border-current`}
                >
                  {statusConfig[inspection.status as keyof typeof statusConfig].label}
                </Badge>
              </TableCell>
              <TableCell className="text-sm">{inspection.inspector}</TableCell>
              <TableCell className="text-sm">
                {inspection.faultSeverity ? (
                  <Badge variant="secondary" className="text-xs capitalize">
                    {inspection.faultSeverity}
                  </Badge>
                ) : (
                  <span className="text-muted-foreground">—</span>
                )}
              </TableCell>
              <TableCell className="text-sm">
                <div className="flex flex-col gap-0.5">
                  <span>
                    {formatDistanceToNow(new Date(inspection.timestamp), { addSuffix: true })}
                  </span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(inspection.timestamp).toLocaleDateString()}
                  </span>
                </div>
              </TableCell>
              <TableCell className="font-mono text-xs">
                {inspection.latitude && inspection.longitude
                  ? `${Number(inspection.latitude).toFixed(4)}, ${Number(inspection.longitude).toFixed(4)}`
                  : "—"}
              </TableCell>
              <TableCell className="text-sm max-w-[200px] truncate">
                {inspection.notes || <span className="text-muted-foreground">—</span>}
              </TableCell>
              <TableCell className="text-right">
                {onViewSection && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewSection(inspection.sectionId)}
                    data-testid={`button-view-section-${index}`}
                  >
                    <Eye className="h-4 w-4" />
                  </Button>
                )}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
