import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Eye, CheckCircle2, AlertCircle, AlertTriangle, Clock } from "lucide-react";
import type { TrackSection } from "@shared/schema";
import { formatDistanceToNow } from "date-fns";

interface TrackSectionCardProps {
  section: TrackSection;
  onViewDetails: (section: TrackSection) => void;
  onUpdateStatus: (section: TrackSection, status: "safe" | "faulty" | "critical") => void;
}

export function TrackSectionCard({ section, onViewDetails, onUpdateStatus }: TrackSectionCardProps) {
  const statusConfig = {
    safe: {
      icon: CheckCircle2,
      color: "text-green-600 dark:text-green-500",
      bgColor: "bg-green-100 dark:bg-green-900/20",
      borderColor: "border-green-500",
      label: "Safe",
    },
    faulty: {
      icon: AlertCircle,
      color: "text-yellow-600 dark:text-yellow-500",
      bgColor: "bg-yellow-100 dark:bg-yellow-900/20",
      borderColor: "border-yellow-500",
      label: "Faulty",
    },
    critical: {
      icon: AlertTriangle,
      color: "text-red-600 dark:text-red-500",
      bgColor: "bg-red-100 dark:bg-red-900/20",
      borderColor: "border-red-500",
      label: "Critical",
    },
  };

  const config = statusConfig[section.status as keyof typeof statusConfig];
  const StatusIcon = config.icon;
  const isCritical = section.status === "critical";

  return (
    <Card
      className={`hover-elevate border-l-4 ${config.borderColor} ${isCritical ? "animate-pulse" : ""}`}
      data-testid={`track-section-${section.id}`}
    >
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-mono text-sm font-semibold truncate" data-testid={`section-name-${section.id}`}>
              {section.sectionName}
            </h3>
            <p className="font-mono text-xs text-muted-foreground truncate mt-1">
              ID: {section.id.substring(0, 8)}...
            </p>
          </div>
          <div className={`flex h-8 w-8 items-center justify-center rounded-md ${config.bgColor}`}>
            <StatusIcon className={`h-4 w-4 ${config.color}`} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 text-xs">
          <Badge variant="outline" className={`${config.color} border-current`}>
            {config.label}
          </Badge>
          {section.faultCount > 0 && (
            <Badge variant="secondary" className="text-xs">
              {section.faultCount} faults
            </Badge>
          )}
        </div>

        <div className="space-y-1.5 text-xs text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3 w-3" />
            <span className="font-mono truncate">
              {Number(section.latitude).toFixed(4)}, {Number(section.longitude).toFixed(4)}
            </span>
          </div>
          {section.lastInspectionTime && (
            <div className="flex items-center gap-1.5">
              <Clock className="h-3 w-3" />
              <span>
                {formatDistanceToNow(new Date(section.lastInspectionTime), { addSuffix: true })}
              </span>
            </div>
          )}
          {section.lastInspector && (
            <div className="text-xs">
              Inspector: {section.lastInspector}
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-2">
          <Button
            size="sm"
            variant="outline"
            className="flex-1"
            onClick={() => onViewDetails(section)}
            data-testid={`button-view-details-${section.id}`}
          >
            <Eye className="h-3 w-3 mr-1" />
            Details
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
