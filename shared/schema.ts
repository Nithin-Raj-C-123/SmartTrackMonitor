import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Track Sections Table
export const trackSections = pgTable("track_sections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sectionName: text("section_name").notNull(),
  status: text("status").notNull().default("safe"), // safe, faulty, critical
  latitude: decimal("latitude", { precision: 10, scale: 7 }).notNull(),
  longitude: decimal("longitude", { precision: 10, scale: 7 }).notNull(),
  lastInspectionTime: timestamp("last_inspection_time").defaultNow(),
  lastInspector: text("last_inspector"),
  faultCount: integer("fault_count").notNull().default(0),
  criticalFaultCount: integer("critical_fault_count").notNull().default(0),
  qrCode: text("qr_code"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Inspection History Table
export const inspectionHistory = pgTable("inspection_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  sectionId: varchar("section_id").notNull().references(() => trackSections.id, { onDelete: "cascade" }),
  status: text("status").notNull(), // safe, faulty, critical
  inspector: text("inspector").notNull(),
  notes: text("notes"),
  timestamp: timestamp("timestamp").notNull().defaultNow(),
  faultSeverity: text("fault_severity"), // low, medium, high, critical
  latitude: decimal("latitude", { precision: 10, scale: 7 }),
  longitude: decimal("longitude", { precision: 10, scale: 7 }),
});

// System Settings Table
export const systemSettings = pgTable("system_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  autoRefreshEnabled: boolean("auto_refresh_enabled").notNull().default(true),
  autoRefreshInterval: integer("auto_refresh_interval").notNull().default(10), // seconds
  soundAlertsEnabled: boolean("sound_alerts_enabled").notNull().default(true),
  theme: text("theme").notNull().default("light"), // light, dark
});

// Relations
export const trackSectionsRelations = relations(trackSections, ({ many }) => ({
  inspections: many(inspectionHistory),
}));

export const inspectionHistoryRelations = relations(inspectionHistory, ({ one }) => ({
  section: one(trackSections, {
    fields: [inspectionHistory.sectionId],
    references: [trackSections.id],
  }),
}));

// Insert Schemas
export const insertTrackSectionSchema = createInsertSchema(trackSections).omit({
  id: true,
  createdAt: true,
  lastInspectionTime: true,
}).extend({
  sectionName: z.string().min(1, "Section name is required"),
  status: z.enum(["safe", "faulty", "critical"]).default("safe"),
  latitude: z.string().regex(/^-?\d+(\.\d+)?$/, "Invalid latitude"),
  longitude: z.string().regex(/^-?\d+(\.\d+)?$/, "Invalid longitude"),
});

export const insertInspectionHistorySchema = createInsertSchema(inspectionHistory).omit({
  id: true,
  timestamp: true,
}).extend({
  sectionId: z.string().min(1, "Section ID is required"),
  status: z.enum(["safe", "faulty", "critical"]),
  inspector: z.string().min(1, "Inspector name is required"),
  faultSeverity: z.enum(["low", "medium", "high", "critical"]).optional(),
});

export const insertSystemSettingsSchema = createInsertSchema(systemSettings).omit({
  id: true,
});

export const updateTrackSectionStatusSchema = z.object({
  status: z.enum(["safe", "faulty", "critical"]),
  inspector: z.string().min(1, "Inspector name is required"),
  notes: z.string().optional(),
  faultSeverity: z.enum(["low", "medium", "high", "critical"]).optional(),
});

// Export Types
export type TrackSection = typeof trackSections.$inferSelect;
export type InsertTrackSection = z.infer<typeof insertTrackSectionSchema>;
export type InspectionHistory = typeof inspectionHistory.$inferSelect;
export type InsertInspectionHistory = z.infer<typeof insertInspectionHistorySchema>;
export type SystemSettings = typeof systemSettings.$inferSelect;
export type InsertSystemSettings = z.infer<typeof insertSystemSettingsSchema>;
export type UpdateTrackSectionStatus = z.infer<typeof updateTrackSectionStatusSchema>;
