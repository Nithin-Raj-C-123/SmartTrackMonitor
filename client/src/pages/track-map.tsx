import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { GPSMapView } from "@/components/gps-map-view";
import { SectionDetailPanel } from "@/components/section-detail-panel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin } from "lucide-react";
import type { TrackSection, InspectionHistory } from "@shared/schema";

export default function TrackMap() {
  const [selectedSection, setSelectedSection] = useState<TrackSection | null>(null);
  const [statusFilter, setStatusFilter] = useState<"all" | "safe" | "faulty" | "critical">("all");

  const { data: sections = [] } = useQuery<TrackSection[]>({
    queryKey: ["/api/sections"],
    refetchInterval: 10000,
  });

  const { data: allInspections = [] } = useQuery<InspectionHistory[]>({
    queryKey: ["/api/inspections"],
  });

  const selectedSectionInspections = selectedSection
    ? allInspections.filter((i) => i.sectionId === selectedSection.id)
    : [];

  const filteredSections = sections.filter((section) => {
    return statusFilter === "all" || section.status === statusFilter;
  });

  const statusCounts = {
    all: sections.length,
    safe: sections.filter((s) => s.status === "safe").length,
    faulty: sections.filter((s) => s.status === "faulty").length,
    critical: sections.filter((s) => s.status === "critical").length,
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Track Map</h1>
        <p className="text-muted-foreground mt-1">
          GPS visualization of all railway track sections
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <MapPin className="h-4 w-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">Filter by status:</span>
        <Button
          variant={statusFilter === "all" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("all")}
          data-testid="filter-all"
        >
          All ({statusCounts.all})
        </Button>
        <Button
          variant={statusFilter === "safe" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("safe")}
          className={statusFilter === "safe" ? "" : ""}
          data-testid="filter-safe"
        >
          <Badge variant="outline" className="text-green-600 dark:text-green-500 border-green-500 mr-2">
            Safe
          </Badge>
          {statusCounts.safe}
        </Button>
        <Button
          variant={statusFilter === "faulty" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("faulty")}
          data-testid="filter-faulty"
        >
          <Badge variant="outline" className="text-yellow-600 dark:text-yellow-500 border-yellow-500 mr-2">
            Faulty
          </Badge>
          {statusCounts.faulty}
        </Button>
        <Button
          variant={statusFilter === "critical" ? "default" : "outline"}
          size="sm"
          onClick={() => setStatusFilter("critical")}
          data-testid="filter-critical"
        >
          <Badge variant="outline" className="text-red-600 dark:text-red-500 border-red-500 mr-2">
            Critical
          </Badge>
          {statusCounts.critical}
        </Button>
      </div>

      <GPSMapView sections={filteredSections} onSectionClick={setSelectedSection} />

      {selectedSection && (
        <SectionDetailPanel
          section={selectedSection}
          inspections={selectedSectionInspections}
          onClose={() => setSelectedSection(null)}
          onUpdateStatus={() => {}}
        />
      )}
    </div>
  );
}
