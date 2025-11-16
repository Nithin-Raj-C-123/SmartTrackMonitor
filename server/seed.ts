import { db } from "./db";
import { trackSections, inspectionHistory } from "@shared/schema";

async function seed() {
  console.log("Seeding database...");

  // Sample track sections across India
  const sections = [
    {
      sectionName: "Delhi-Mumbai Track A-101",
      status: "safe" as const,
      latitude: "28.7041",
      longitude: "77.1025",
      lastInspector: "Rajesh Kumar",
    },
    {
      sectionName: "Delhi-Mumbai Track A-102",
      status: "safe" as const,
      latitude: "28.6139",
      longitude: "77.2090",
      lastInspector: "Priya Singh",
    },
    {
      sectionName: "Chennai-Bangalore Track B-201",
      status: "faulty" as const,
      latitude: "13.0827",
      longitude: "80.2707",
      lastInspector: "Suresh Nair",
    },
    {
      sectionName: "Mumbai-Pune Track C-301",
      status: "critical" as const,
      latitude: "19.0760",
      longitude: "72.8777",
      lastInspector: "Amit Patel",
    },
    {
      sectionName: "Kolkata-Howrah Bridge Track D-401",
      status: "safe" as const,
      latitude: "22.5726",
      longitude: "88.3639",
      lastInspector: "Ananya Das",
    },
    {
      sectionName: "Bangalore-Mysore Track E-501",
      status: "safe" as const,
      latitude: "12.9716",
      longitude: "77.5946",
      lastInspector: "Kiran Reddy",
    },
    {
      sectionName: "Hyderabad-Secunderabad Track F-601",
      status: "faulty" as const,
      latitude: "17.3850",
      longitude: "78.4867",
      lastInspector: "Lakshmi Menon",
    },
    {
      sectionName: "Jaipur-Agra Track G-701",
      status: "safe" as const,
      latitude: "26.9124",
      longitude: "75.7873",
      lastInspector: "Vikram Sharma",
    },
    {
      sectionName: "Ahmedabad-Vadodara Track H-801",
      status: "critical" as const,
      latitude: "23.0225",
      longitude: "72.5714",
      lastInspector: "Neha Desai",
    },
    {
      sectionName: "Lucknow-Kanpur Track I-901",
      status: "safe" as const,
      latitude: "26.8467",
      longitude: "80.9462",
      lastInspector: "Rahul Verma",
    },
    {
      sectionName: "Patna-Gaya Track J-1001",
      status: "safe" as const,
      latitude: "25.5941",
      longitude: "85.1376",
      lastInspector: "Sunita Jha",
    },
    {
      sectionName: "Bhopal-Indore Track K-1101",
      status: "faulty" as const,
      latitude: "23.2599",
      longitude: "77.4126",
      lastInspector: "Manoj Tiwari",
    },
  ];

  const createdSections = await db.insert(trackSections).values(sections).returning();
  console.log(`Created ${createdSections.length} track sections`);

  // Create some inspection history
  const inspections = [];
  for (const section of createdSections) {
    // Add 2-5 random inspections per section
    const numInspections = Math.floor(Math.random() * 4) + 2;
    
    for (let i = 0; i < numInspections; i++) {
      const daysAgo = Math.floor(Math.random() * 30) + 1;
      const timestamp = new Date();
      timestamp.setDate(timestamp.getDate() - daysAgo);
      
      inspections.push({
        sectionId: section.id,
        status: i === 0 ? section.status : (["safe", "safe", "faulty"][Math.floor(Math.random() * 3)] as "safe" | "faulty" | "critical"),
        inspector: section.lastInspector || "Unknown",
        notes: i === 0 && section.status !== "safe" 
          ? `${section.status === "critical" ? "Severe damage detected. Immediate attention required." : "Minor wear detected. Schedule maintenance."}`
          : undefined,
        timestamp,
        faultSeverity: section.status !== "safe" ? (section.status === "critical" ? "critical" : "medium") as "low" | "medium" | "high" | "critical" : undefined,
        latitude: section.latitude,
        longitude: section.longitude,
      });
    }
  }

  await db.insert(inspectionHistory).values(inspections);
  console.log(`Created ${inspections.length} inspection records`);

  console.log("Seeding completed!");
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
