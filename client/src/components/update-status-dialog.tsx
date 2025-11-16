import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { TrackSection, UpdateTrackSectionStatus } from "@shared/schema";

interface UpdateStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  section: TrackSection | null;
}

export function UpdateStatusDialog({ open, onOpenChange, section }: UpdateStatusDialogProps) {
  const [formData, setFormData] = useState({
    status: "safe" as "safe" | "faulty" | "critical",
    inspector: "",
    notes: "",
    faultSeverity: "" as "" | "low" | "medium" | "high" | "critical",
  });
  const { toast } = useToast();

  const updateStatusMutation = useMutation({
    mutationFn: async (data: { sectionId: string; update: UpdateTrackSectionStatus }) => {
      return await apiRequest("PATCH", `/api/sections/${data.sectionId}/status`, data.update);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/sections"] });
      queryClient.invalidateQueries({ queryKey: ["/api/inspections"] });
      toast({
        title: "Status Updated",
        description: "Track section status has been updated successfully",
      });
      onOpenChange(false);
      setFormData({ status: "safe", inspector: "", notes: "", faultSeverity: "" });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!section || !formData.inspector) {
      toast({
        title: "Validation Error",
        description: "Inspector name is required",
        variant: "destructive",
      });
      return;
    }

    const update: UpdateTrackSectionStatus = {
      status: formData.status,
      inspector: formData.inspector,
      notes: formData.notes || undefined,
      faultSeverity: formData.faultSeverity || undefined,
    };

    updateStatusMutation.mutate({ sectionId: section.id, update });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="dialog-update-status">
        <DialogHeader>
          <DialogTitle>Update Section Status</DialogTitle>
          {section && (
            <p className="text-sm text-muted-foreground font-mono">{section.sectionName}</p>
          )}
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-3">
            <Label>Status</Label>
            <RadioGroup
              value={formData.status}
              onValueChange={(v) => setFormData({ ...formData, status: v as any })}
            >
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="safe" id="safe" data-testid="radio-safe" />
                <Label htmlFor="safe" className="cursor-pointer">Safe</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="faulty" id="faulty" data-testid="radio-faulty" />
                <Label htmlFor="faulty" className="cursor-pointer">Faulty</Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="critical" id="critical" data-testid="radio-critical" />
                <Label htmlFor="critical" className="cursor-pointer">Critical</Label>
              </div>
            </RadioGroup>
          </div>

          {formData.status !== "safe" && (
            <div className="space-y-2">
              <Label htmlFor="severity">Fault Severity</Label>
              <Select
                value={formData.faultSeverity}
                onValueChange={(v) => setFormData({ ...formData, faultSeverity: v as any })}
              >
                <SelectTrigger data-testid="select-severity">
                  <SelectValue placeholder="Select severity" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="inspector">Inspector Name</Label>
            <Input
              id="inspector"
              placeholder="Enter your name"
              value={formData.inspector}
              onChange={(e) => setFormData({ ...formData, inspector: e.target.value })}
              data-testid="input-inspector"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="notes">Notes (Optional)</Label>
            <Textarea
              id="notes"
              placeholder="Add any observations or notes..."
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              data-testid="textarea-notes"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-testid="button-cancel-update"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={updateStatusMutation.isPending}
              data-testid="button-submit-update"
            >
              {updateStatusMutation.isPending ? "Updating..." : "Update Status"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
