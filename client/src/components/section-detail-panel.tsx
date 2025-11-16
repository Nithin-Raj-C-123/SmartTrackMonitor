import { X, MapPin, Clock, User, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { TrackSection, InspectionHistory } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";
import { QRCodeDisplay } from "./qr-code-display";

interface SectionDetailPanelProps {
  section: TrackSection;
  inspections: InspectionHistory[];
  onClose: () => void;
  onUpdateStatus: (status: "safe" | "faulty" | "critical", inspector: string, notes?: string) => void;
}

export function SectionDetailPanel({
  section,
  inspections,
  onClose,
  onUpdateStatus,
}: SectionDetailPanelProps) {
  const statusConfig = {
    safe: { color: "text-green-600 dark:text-green-500", label: "Safe" },
    faulty: { color: "text-yellow-600 dark:text-yellow-500", label: "Faulty" },
    critical: { color: "text-red-600 dark:text-red-500", label: "Critical" },
  };

  const config = statusConfig[section.status as keyof typeof statusConfig];

  return (
    <div className="fixed right-0 top-0 h-full w-full md:w-[500px] bg-background border-l border-border shadow-2xl z-50 flex flex-col">
      <div className="flex items-center justify-between p-4 border-b border-border">
        <h2 className="text-xl font-semibold">Section Details</h2>
        <Button
          variant="ghost"
          size="icon"
          onClick={onClose}
          data-testid="button-close-panel"
        >
          <X className="h-5 w-5" />
        </Button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 space-y-6">
          {/* Section Header */}
          <div>
            <h3 className="text-2xl font-bold font-mono">{section.sectionName}</h3>
            <p className="text-sm text-muted-foreground font-mono mt-1">
              ID: {section.id}
            </p>
            <div className="mt-3">
              <Badge variant="outline" className={`${config.color} border-current`}>
                {config.label}
              </Badge>
            </div>
          </div>

          <Separator />

          {/* Location Info */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm uppercase text-muted-foreground">
              Location Information
            </h4>
            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">GPS Coordinates</p>
                  <p className="font-mono text-muted-foreground">
                    {Number(section.latitude).toFixed(6)}, {Number(section.longitude).toFixed(6)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* Inspection Info */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm uppercase text-muted-foreground">
              Inspection Status
            </h4>
            <div className="space-y-2 text-sm">
              {section.lastInspectionTime && (
                <div className="flex items-start gap-2">
                  <Clock className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Last Inspection</p>
                    <p className="text-muted-foreground">
                      {formatDistanceToNow(new Date(section.lastInspectionTime), {
                        addSuffix: true,
                      })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(section.lastInspectionTime).toLocaleString()}
                    </p>
                  </div>
                </div>
              )}
              {section.lastInspector && (
                <div className="flex items-start gap-2">
                  <User className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div>
                    <p className="font-medium">Last Inspector</p>
                    <p className="text-muted-foreground">{section.lastInspector}</p>
                  </div>
                </div>
              )}
              <div className="flex items-start gap-2">
                <AlertCircle className="h-4 w-4 mt-0.5 text-muted-foreground" />
                <div>
                  <p className="font-medium">Fault History</p>
                  <p className="text-muted-foreground">
                    Total Faults: {section.faultCount} | Critical: {section.criticalFaultCount}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <Separator />

          {/* QR Code */}
          <QRCodeDisplay sectionId={section.id} sectionName={section.sectionName} />

          <Separator />

          {/* Inspection History */}
          <div className="space-y-3">
            <h4 className="font-semibold text-sm uppercase text-muted-foreground">
              Recent Inspections ({inspections.length})
            </h4>
            <div className="space-y-3">
              {inspections.length === 0 ? (
                <p className="text-sm text-muted-foreground">No inspection history available</p>
              ) : (
                inspections.slice(0, 10).map((inspection) => (
                  <div
                    key={inspection.id}
                    className="p-3 rounded-md border border-border space-y-1"
                  >
                    <div className="flex items-center justify-between">
                      <Badge
                        variant="outline"
                        className={`${
                          statusConfig[inspection.status as keyof typeof statusConfig].color
                        } border-current`}
                      >
                        {statusConfig[inspection.status as keyof typeof statusConfig].label}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatDistanceToNow(new Date(inspection.timestamp), {
                          addSuffix: true,
                        })}
                      </span>
                    </div>
                    <p className="text-sm">
                      <span className="text-muted-foreground">Inspector:</span>{" "}
                      {inspection.inspector}
                    </p>
                    {inspection.notes && (
                      <p className="text-xs text-muted-foreground">{inspection.notes}</p>
                    )}
                    {inspection.faultSeverity && (
                      <p className="text-xs">
                        <span className="text-muted-foreground">Severity:</span>{" "}
                        {inspection.faultSeverity}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </ScrollArea>
    </div>
  );
}
