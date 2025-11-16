# Smart Railway Track Inspection System - Design Guidelines

## Design Approach: Enterprise Dashboard System
**Selected Framework**: Material Design 3 with inspiration from modern monitoring dashboards (Grafana, Linear, DataDog)
**Justification**: This is a data-intensive, mission-critical monitoring application requiring clear information hierarchy, real-time data visualization, and professional reliability.

---

## Typography System

**Primary Font**: Inter (via Google Fonts CDN)
**Secondary Font**: JetBrains Mono (for technical data, IDs, coordinates)

**Hierarchy**:
- Dashboard Title: text-3xl font-bold (36px)
- Section Headers: text-xl font-semibold (20px)
- Card Titles: text-lg font-medium (18px)
- Body Text: text-base font-normal (16px)
- Data Labels: text-sm font-medium (14px)
- Metadata/Timestamps: text-xs font-normal (12px)
- Technical IDs: JetBrains Mono, text-sm

---

## Layout & Spacing System

**Container Strategy**:
- Full viewport application (h-screen, overflow-hidden)
- Sidebar navigation: w-64 (256px), fixed left
- Main content area: Remaining width with p-6 padding
- No traditional "hero section" - immediate dashboard view

**Spacing Units** (Tailwind):
- Micro spacing: p-2, gap-2 (8px) - within cards, small gaps
- Standard spacing: p-4, gap-4 (16px) - card padding, grid gaps
- Section spacing: p-6, gap-6 (24px) - main content padding
- Large spacing: p-8, gap-8 (32px) - major section separation

**Grid System**:
- Dashboard overview: 4-column grid (grid-cols-4) for metric cards
- Track visualization: 2-column (grid-cols-2) - map on left, details on right
- History table: Full-width single column
- Responsive: grid-cols-1 md:grid-cols-2 lg:grid-cols-4

---

## Component Library

### 1. Navigation Architecture
**Sidebar** (Fixed Left):
- Company logo/system title at top
- Navigation menu items with icons (Heroicons)
- Active state: Subtle background highlight
- Sections: Dashboard, Track Map, History, Reports, Settings, Theme Toggle
- User profile at bottom with logout option

### 2. Dashboard Overview Section
**Metric Cards** (4-column grid):
- Total Sections card
- Safe Sections card  
- Faulty Sections card
- Critical Sections card
- Each card: Large number (text-4xl), label (text-sm), icon, trend indicator
- Card styling: Rounded corners (rounded-xl), shadow (shadow-md), padding (p-6)

**Status Chart Row**:
- Bar chart showing safe vs faulty distribution
- Pie chart for status breakdown
- Use Chart.js library via CDN
- Container: 2-column grid, each chart in card with rounded-xl, shadow-lg

### 3. Real-Time Track Monitoring
**Track Section Grid** (Primary Feature):
- Masonry-style or uniform grid layout (grid-cols-3 lg:grid-cols-4 xl:grid-cols-6)
- Each track section as a card showing:
  - Section ID (bold, JetBrains Mono)
  - Status indicator (border treatment, not background)
  - Last inspection timestamp
  - Inspector name
  - Quick action buttons (View Details, Mark Safe/Faulty)
- Auto-refresh indicator: Pulsing dot in corner
- Blinking animation for critical alerts (animate-pulse)

### 4. Interactive Map View
**GPS Integration Panel**:
- Full-width map container using Leaflet.js (CDN)
- Map height: h-[600px]
- Color-coded markers for each track section
- Clicking marker opens popup with section details
- Filter controls above map (buttons for Safe/Faulty/Critical/All)

### 5. Detail Panel/Modal
**Section Details Overlay**:
- Slide-out panel from right (w-96, fixed right)
- Contains:
  - Section header with ID and QR code display
  - Inspection history timeline
  - Fault severity indicator
  - GPS coordinates
  - Last 10 inspection records
  - Export section report button
- Close button (×) top-right

### 6. Alert System
**Notification Toast**:
- Fixed top-right position
- Stack multiple alerts vertically (gap-2)
- Each alert: Icon, message, timestamp, dismiss button
- Auto-dismiss after 5 seconds
- Sound alert toggle in settings

### 7. Filter & Search Bar
**Control Panel** (Above track grid):
- Search input: Search by section ID
- Filter dropdown: Status filter (Safe/Faulty/Critical/Recently Checked)
- Sort dropdown: Sort by (ID, Last Inspection, Status)
- Refresh button with loading spinner
- Auto-refresh toggle switch
- Layout: Horizontal flex with gap-4

### 8. Data Tables
**Inspection History Table**:
- Full-width responsive table
- Columns: Section ID, Status, Inspector, Timestamp, Location, Actions
- Alternating row treatment for readability
- Sticky header (sticky top-0)
- Pagination controls at bottom
- Export to CSV button above table

### 9. QR Code Components
**QR Generator/Scanner**:
- Each section detail includes generated QR code (use qrcode.js library)
- Scanner button opens camera modal
- Display QR in 150x150px container
- Download QR option

### 10. Reports & Export
**Export Panel**:
- Format selection: Radio buttons for CSV, TXT, PDF
- Date range picker
- Filter options (include only faulty, all sections, etc.)
- Generate Report button (prominent, w-full)
- Download history list showing past exports

### 11. Settings Panel
**Configuration Interface**:
- Theme toggle: Light/Dark switch (prominent at top)
- Auto-refresh interval slider (5s to 60s)
- Sound alerts toggle
- Notification preferences checkboxes
- Add/Remove track sections form
- Save button at bottom

---

## Icon System
**Library**: Heroicons (via CDN)
**Usage**:
- Navigation: outline style, 24px
- Status indicators: solid style, 20px  
- Action buttons: outline style, 20px
- Alerts: solid style, 24px

---

## Visual Treatment Notes

**Functional Status Colors** (Critical to Application):
- Safe status: Green indicators (border-green-500, text-green-600)
- Faulty status: Yellow/amber indicators (border-yellow-500, text-yellow-600)
- Critical status: Red indicators (border-red-500, text-red-600, animate-pulse)
- Note: These are functional, not aesthetic choices

**Elevation & Depth**:
- Cards: shadow-md for standard cards
- Active/Hover cards: shadow-lg transition
- Modals/Panels: shadow-2xl
- Buttons: shadow-sm, hover:shadow-md

**Border Radius**:
- Cards: rounded-xl (12px)
- Buttons: rounded-lg (8px)
- Inputs: rounded-md (6px)
- Modal: rounded-2xl (16px)

---

## Animations (Minimal)
- Critical alerts: animate-pulse (subtle pulsing)
- Loading states: Spinner rotation
- Panel transitions: slide-in from right (300ms)
- Toast notifications: fade-in from top
- No decorative animations

---

## Responsive Behavior
- Desktop (lg): Full sidebar + 4-column grids
- Tablet (md): Collapsible sidebar + 2-column grids  
- Mobile: Hidden sidebar (hamburger menu) + single column

---

## Images
No hero images or decorative imagery. This is a pure data dashboard focused on clarity and functionality.