import { 
  trackSections, 
  inspectionHistory, 
  systemSettings,
  type TrackSection, 
  type InsertTrackSection,
  type InspectionHistory,
  type InsertInspectionHistory,
  type SystemSettings,
  type InsertSystemSettings,
  type UpdateTrackSectionStatus
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // Track Sections
  getAllSections(): Promise<TrackSection[]>;
  getSectionById(id: string): Promise<TrackSection | undefined>;
  createSection(section: InsertTrackSection): Promise<TrackSection>;
  updateSectionStatus(id: string, update: UpdateTrackSectionStatus): Promise<TrackSection | undefined>;
  deleteSection(id: string): Promise<void>;
  
  // Inspection History
  getAllInspections(): Promise<InspectionHistory[]>;
  getInspectionsBySection(sectionId: string): Promise<InspectionHistory[]>;
  createInspection(inspection: InsertInspectionHistory): Promise<InspectionHistory>;
  
  // System Settings
  getSettings(): Promise<SystemSettings | undefined>;
  updateSettings(settings: Partial<InsertSystemSettings>): Promise<SystemSettings>;
}

export class DatabaseStorage implements IStorage {
  // Track Sections
  async getAllSections(): Promise<TrackSection[]> {
    return await db.select().from(trackSections).orderBy(trackSections.sectionName);
  }

  async getSectionById(id: string): Promise<TrackSection | undefined> {
    const [section] = await db.select().from(trackSections).where(eq(trackSections.id, id));
    return section || undefined;
  }

  async createSection(insertSection: InsertTrackSection): Promise<TrackSection> {
    const [section] = await db
      .insert(trackSections)
      .values({
        ...insertSection,
        qrCode: JSON.stringify({
          id: "temp",
          name: insertSection.sectionName,
          type: "railway-track-section",
        }),
      })
      .returning();
    
    // Update QR code with actual ID
    const [updated] = await db
      .update(trackSections)
      .set({
        qrCode: JSON.stringify({
          id: section.id,
          name: section.sectionName,
          type: "railway-track-section",
        }),
      })
      .where(eq(trackSections.id, section.id))
      .returning();
    
    return updated;
  }

  async updateSectionStatus(id: string, update: UpdateTrackSectionStatus): Promise<TrackSection | undefined> {
    const section = await this.getSectionById(id);
    if (!section) return undefined;

    // Create inspection record
    await this.createInspection({
      sectionId: id,
      status: update.status,
      inspector: update.inspector,
      notes: update.notes,
      faultSeverity: update.faultSeverity,
      latitude: section.latitude,
      longitude: section.longitude,
    });

    // Update section
    const newFaultCount = update.status !== "safe" ? section.faultCount + 1 : section.faultCount;
    const newCriticalCount = update.status === "critical" ? section.criticalFaultCount + 1 : section.criticalFaultCount;

    const [updated] = await db
      .update(trackSections)
      .set({
        status: update.status,
        lastInspector: update.inspector,
        lastInspectionTime: new Date(),
        faultCount: newFaultCount,
        criticalFaultCount: newCriticalCount,
      })
      .where(eq(trackSections.id, id))
      .returning();

    return updated || undefined;
  }

  async deleteSection(id: string): Promise<void> {
    await db.delete(trackSections).where(eq(trackSections.id, id));
  }

  // Inspection History
  async getAllInspections(): Promise<InspectionHistory[]> {
    return await db
      .select()
      .from(inspectionHistory)
      .orderBy(desc(inspectionHistory.timestamp));
  }

  async getInspectionsBySection(sectionId: string): Promise<InspectionHistory[]> {
    return await db
      .select()
      .from(inspectionHistory)
      .where(eq(inspectionHistory.sectionId, sectionId))
      .orderBy(desc(inspectionHistory.timestamp));
  }

  async createInspection(insertInspection: InsertInspectionHistory): Promise<InspectionHistory> {
    const [inspection] = await db
      .insert(inspectionHistory)
      .values(insertInspection)
      .returning();
    return inspection;
  }

  // System Settings
  async getSettings(): Promise<SystemSettings | undefined> {
    const [settings] = await db.select().from(systemSettings).limit(1);
    
    if (!settings) {
      // Create default settings
      const [newSettings] = await db
        .insert(systemSettings)
        .values({
          autoRefreshEnabled: true,
          autoRefreshInterval: 10,
          soundAlertsEnabled: true,
          theme: "light",
        })
        .returning();
      return newSettings;
    }
    
    return settings;
  }

  async updateSettings(settings: Partial<InsertSystemSettings>): Promise<SystemSettings> {
    const current = await this.getSettings();
    
    if (!current) {
      const [newSettings] = await db
        .insert(systemSettings)
        .values(settings as InsertSystemSettings)
        .returning();
      return newSettings;
    }

    const [updated] = await db
      .update(systemSettings)
      .set(settings)
      .where(eq(systemSettings.id, current.id))
      .returning();
    
    return updated;
  }
}

export const storage = new DatabaseStorage();
