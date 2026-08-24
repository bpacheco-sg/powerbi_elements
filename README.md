# Clean Filter Dropdown — Power BI Custom Visual

A minimal, Apple-inspired dropdown filter for Power BI: a single trigger button that
opens a searchable, checkbox-style list (rounded corners, subtle shadow, system-blue
accent, smooth open/close transitions). Selecting values applies a filter to the
report page using the standard Power BI filtering API (`host.applyJsonFilter`), so it
behaves like a native slicer.

## What you need locally

- Node.js 18+ (LTS recommended)
- Power BI custom visuals tools: `npm install -g powerbi-visuals-tools`

## Build steps

1. Unzip this project folder somewhere on your machine.
2. Open a terminal in the project folder and install dependencies:
   ```
   npm install
   ```
3. Replace `assets/icon.png` with a real 20x20 PNG icon (any placeholder works for
   testing — Power BI just needs a file at that path).
4. To test live inside Power BI Desktop:
   ```
   pbiviz start
   ```
   Then in Power BI Desktop, enable Developer Visual from the Insert ribbon
   (Settings > Options > Preview features > Developer visual, if not already on),
   and add the "Developer Visual" to your report.
5. To produce the importable `.pbiviz` file:
   ```
   pbiviz package
   ```
   This creates `dist/appleFilterSlicer.pbiviz`, which you import into Power BI
   Desktop via Insert > More visuals > Import a visual from a file, or upload to
   your organization's visual library.

## Using it in a report

1. Drag any single column (text, date, or numeric — it will be treated as
   categories) into the "Field" data role.
2. Click the dropdown, search or scroll, and click values to select/deselect them.
3. The visual applies an "In" filter on that column to the rest of the page —
   other visuals filter automatically, just like a standard slicer.
4. Format pane options let you change the accent color, corner radius, font size,
   and placeholder text.

## Files

- `pbiviz.json` — visual manifest/metadata
- `capabilities.json` — data roles, data view mapping, filtering capability, format
  pane object definitions
- `src/visual.ts` — visual logic (dropdown, search, selection, filter application)
- `src/settings.ts` — format pane settings model
- `style/visual.less` — Apple-style visual design
