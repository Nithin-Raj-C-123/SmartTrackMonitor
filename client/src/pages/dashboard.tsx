import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Plus, QrCode, RefreshCw } from "lucide-react";
import { TrackMetricsCards } from "@/components/track-metrics-cards";
import { StatusCharts } from "@/components/status-charts";
import { TrackSectionCard } from "@/components/track-section-card";
import { FilterControls } from "@/components/filter-controls";
import { SectionDetailPanel } from "@/components/section-detail-panel";
import { AddSectionDialog } from "@/components/add-section-dialog";
import { UpdateStatusDialog } from "@/components/update-status-dialog";
import { QRScanner } from "@/components/qr-scanner";
import { useToast } from "@/hooks/use-toast";
import { playAlertSound } from "@/lib/sound-alerts";
import type { TrackSection, InspectionHistory } from "@shared/schema";
import { queryClient } from "@/lib/queryClient";

export default function Dashboard() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedSection, setSelectedSection] = useState<TrackSection | null>(null);
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showUpdateDialog, setShowUpdateDialog] = useState(false);
  const [sectionToUpdate, setSectionToUpdate] = useState<TrackSection | null>(null);
  const [showQRScanner, setShowQRScanner] = useState(false);
  const { toast } = useToast();

  const { data: sections = [], isLoading: sectionsLoading, refetch: refetchSections } = useQuery<TrackSection[]>({
    queryKey: ["/api/sections"],
    refetchInterval: autoRefresh ? 10000 : false,
  });

  const { data: allInspections = [] } = useQuery<InspectionHistory[]>({
    queryKey: ["/api/inspections"],
    refetchInterval: autoRefresh ? 10000 : false,
  });

  const selectedSectionInspections = selectedSection
    ? allInspections.filter((i) => i.sectionId === selectedSection.id)
    : [];

  // Sound alert for new critical sections
  useEffect(() => {
    const criticalCount = sections.filter((s) => s.status === "critical").length;
    if (criticalCount > 0) {
      const soundEnabled = localStorage.getItem("sound-alerts-enabled") !== "false";
      if (soundEnabled) {
        playAlertSound("critical");
      }
    }
  }, [sections]);

  const filteredSections = sections
    .filter((section) => {
      const matchesSearch = section.sectionName
        .toLowerCase()
        .includes(searchQuery.toLowerCase()) || section.id.toLowerCase().includes(searchQuery.toLowerCase());
      
      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "recent" && section.lastInspectionTime
          ? (new Date().getTime() - new Date(section.lastInspectionTime).getTime()) < 3600000
          : false) ||
        section.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

  const handleQRScanSuccess = (sectionId: string, sectionName: string) => {
    const section = sections.find((s) => s.id === sectionId);
    if (section) {
      setSelectedSection(section);
      setShowQRScanner(false);
      toast({
        title: "Section Found",
        description: `Viewing ${sectionName}`,
      });
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-muted-foreground mt-1">
            Real-time railway track monitoring and inspection
          </p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setShowQRScanner(true)}
            data-testid="button-open-qr-scanner"
          >
            <QrCode className="h-4 w-4 mr-2" />
            Scan QR
          </Button>
          <Button onClick={() => setShowAddDialog(true)} data-testid="button-add-section">
            <Plus className="h-4 w-4 mr-2" />
            Add Section
          </Button>
        </div>
      </div>

      <TrackMetricsCards sections={sections} />

      <StatusCharts sections={sections} />

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Track Sections</h2>
        <FilterControls
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          statusFilter={statusFilter}
          onStatusFilterChange={setStatusFilter}
          autoRefresh={autoRefresh}
          onAutoRefreshChange={setAutoRefresh}
          onManualRefresh={() => {
            refetchSections();
            toast({ title: "Refreshed", description: "Data updated successfully" });
          }}
          isRefreshing={sectionsLoading}
        />

        {sectionsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-48 bg-muted animate-pulse rounded-md" />
            ))}
          </div>
        ) : filteredSections.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <p>No sections found matching your criteria</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredSections.map((section) => (
              <TrackSectionCard
                key={section.id}
                section={section}
                onViewDetails={setSelectedSection}
                onUpdateStatus={(section, status) => {
                  setSectionToUpdate(section);
                  setShowUpdateDialog(true);
                }}
              />
            ))}
          </div>
        )}
      </div>

      {selectedSection && (
        <SectionDetailPanel
          section={selectedSection}
          inspections={selectedSectionInspections}
          onClose={() => setSelectedSection(null)}
          onUpdateStatus={(status, inspector, notes) => {
            setSectionToUpdate(selectedSection);
            setShowUpdateDialog(true);
          }}
        />
      )}

      <AddSectionDialog open={showAddDialog} onOpenChange={setShowAddDialog} />
      
      <UpdateStatusDialog
        open={showUpdateDialog}
        onOpenChange={setShowUpdateDialog}
        section={sectionToUpdate}
      />

      {showQRScanner && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="w-full max-w-md">
            <QRScanner
              onScanSuccess={handleQRScanSuccess}
              onClose={() => setShowQRScanner(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
