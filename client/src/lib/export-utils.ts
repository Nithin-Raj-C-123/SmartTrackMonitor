import type { TrackSection, InspectionHistory } from "@shared/schema";

export function exportToCSV(
  sections: TrackSection[],
  inspections: InspectionHistory[]
) {
  const csvContent = [
    // Headers
    ["Section ID", "Section Name", "Status", "Location", "Last Inspector", "Last Inspection", "Fault Count", "Critical Faults"].join(","),
    // Data rows
    ...sections.map((section) =>
      [
        section.id,
        section.sectionName,
        section.status,
        `"${section.latitude},${section.longitude}"`,
        section.lastInspector || "N/A",
        section.lastInspectionTime
          ? new Date(section.lastInspectionTime).toLocaleString()
          : "N/A",
        section.faultCount,
        section.criticalFaultCount,
      ].join(",")
    ),
  ].join("\n");

  return csvContent;
}

export function exportToText(
  sections: TrackSection[],
  inspections: InspectionHistory[]
) {
  const lines = [
    "=".repeat(80),
    "RAILWAY TRACK INSPECTION REPORT",
    `Generated: ${new Date().toLocaleString()}`,
    "=".repeat(80),
    "",
    "TRACK SECTIONS SUMMARY",
    "-".repeat(80),
    "",
  ];

  sections.forEach((section, index) => {
    lines.push(`${index + 1}. ${section.sectionName} (${section.id})`);
    lines.push(`   Status: ${section.status.toUpperCase()}`);
    lines.push(`   Location: ${section.latitude}, ${section.longitude}`);
    lines.push(`   Last Inspector: ${section.lastInspector || "N/A"}`);
    lines.push(
      `   Last Inspection: ${
        section.lastInspectionTime
          ? new Date(section.lastInspectionTime).toLocaleString()
          : "N/A"
      }`
    );
    lines.push(`   Total Faults: ${section.faultCount}`);
    lines.push(`   Critical Faults: ${section.criticalFaultCount}`);
    lines.push("");
  });

  return lines.join("\n");
}

export function downloadFile(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
