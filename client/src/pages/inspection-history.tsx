import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { InspectionHistoryTable } from "@/components/inspection-history-table";
import { SectionDetailPanel } from "@/components/section-detail-panel";
import { Input } from "@/components/ui/input";
import { Search } from "lucide-react";
import type { InspectionHistory, TrackSection } from "@shared/schema";

export default function InspectionHistoryPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);

  const { data: inspections = [], isLoading } = useQuery<InspectionHistory[]>({
    queryKey: ["/api/inspections"],
    refetchInterval: 10000,
  });

  const { data: sections = [] } = useQuery<TrackSection[]>({
    queryKey: ["/api/sections"],
  });

  const selectedSection = selectedSectionId
    ? sections.find((s) => s.id === selectedSectionId)
    : null;

  const selectedSectionInspections = selectedSection
    ? inspections.filter((i) => i.sectionId === selectedSection.id)
    : [];

  const filteredInspections = inspections.filter((inspection) => {
    const matchesSearch =
      inspection.inspector.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inspection.sectionId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      inspection.notes?.toLowerCase().includes(searchQuery.toLowerCase());

    return matchesSearch;
  });

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Inspection History</h1>
        <p className="text-muted-foreground mt-1">
          Complete record of all track inspections
        </p>
      </div>

      <div className="flex items-center gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search by inspector, section, or notes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
            data-testid="input-search-history"
          />
        </div>
      </div>

      <div className="text-sm text-muted-foreground">
        Showing {filteredInspections.length} of {inspections.length} inspections
      </div>

      {isLoading ? (
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-4 text-muted-foreground">Loading inspections...</p>
        </div>
      ) : (
        <InspectionHistoryTable
          inspections={filteredInspections}
          onViewSection={setSelectedSectionId}
        />
      )}

      {selectedSection && (
        <SectionDetailPanel
          section={selectedSection}
          inspections={selectedSectionInspections}
          onClose={() => setSelectedSectionId(null)}
          onUpdateStatus={() => {}}
        />
      )}
    </div>
  );
}
