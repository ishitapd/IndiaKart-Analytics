# Phase 4A: Enterprise Power BI Dashboard Build Guide (Redesigned Edition)
**IndiaKart E-Commerce Analytics**  
**Analyst:** Ishita | **Target Deliverable:** `Phase4_Dashboard_Ishita.pbix`

---

> **⚠️ Important Note on `.pbix` Creation:**  
> I cannot generate a binary `.pbix` file directly because `.pbix` is a proprietary Microsoft binary archive built inside Power BI Desktop. However, **everything you need to assemble it rapidly has already been generated and upgraded in your workspace**:
> - **5 Corporate Canvas Background Templates (`assets/pbi_bg_page1.png` – `pbi_bg_page5.png`)** — pre-styled 1280×720 corporate layouts with the deep navy vertical sidebar, **IndiaKart logo** at the top, active page pill highlight, **decorative shopping trolley illustration with colourful bags** at the bottom, clean white top header bar, and rounded card frames!
> - **Standalone Brand Visuals (`assets/indiakart_logo.png`, `assets/indiakart_mark.png`, `assets/sidebar_trolley_illustration.png`)**
> - **Enterprise Theme JSON (`IndiaKart_Theme_Ishita.json`)**
> - **Complete DAX Measures (`Phase4_DAX_Measures_Ishita.txt`)** — with exact table/column names, period-over-period comparisons, and conditional formatting
> - **8 Summary CSVs (`pb_*.csv`) + 7 Main CSVs**

---

## Visual Architecture (Corporate Flipkart-Inspired Layout)

Every page uses an identical **1280×720** corporate shell:
- **Left Vertical Sidebar (`0–200 px`, Navy `#1B2A4A`)**:
  - Top (`y: 18–69`): IndiaKart Logo + `E-COMMERCE ANALYTICS` branding
  - Middle (`y: 104–344`): 5 interactive Page Navigation buttons with active page highlighted in Indigo `#4F46E5` + Saffron `#FF9933` indicator bar
  - Bottom (`y: 558–702`): Decorative Shopping Trolley Illustration with colourful Indigo, Teal, Saffron, Amber, and Coral shopping bags
- **Top Header Bar (`200–1280 px`, `y: 0–66 px`, White `#FFFFFF`)**:
  - Left: Current Page Title + dynamic active-filter caption
  - Right: Page-relevant Dropdown Slicers + **Reset Filters** bookmark button
- **Main Canvas (`200–1280 px`, `y: 66–720 px`, `#F5F7FB`)**:
  - Top row: Corporate KPI cards (Main Value + Period-over-Period Delta + Conditional Formatting)
  - Middle/Bottom rows: Interactive Charts, Maps, Tables, and a **Key Insights** card on every page

---

## Step 1: Open Power BI Desktop & Set Up Canvas

1. Open **Power BI Desktop** and close the splash popup.
2. Go to **File → Options and settings → Options → Report settings (Current File)**:
   - Set **Page size** or select canvas → **Format your report page** (paint roller icon on right) → **Canvas settings** → **Type: Custom** → **Width: 1280 px**, **Height: 720 px**.
3. Import the upgraded corporate theme:
   - **View** tab → **Themes** dropdown (▼) → **Browse for themes** → select **`IndiaKart_Theme_Ishita.json`** → **Open**.

---

## Step 2: Load Data & Fix Indian Date Formats (`DD-MM-YYYY`)

Load the main operational CSVs and summary CSVs via **Home → Get data → Text/CSV → Transform Data**:

**Main tables (7):** `orders DA.csv`, `order_items DA.csv`, `customers DA.csv`, `payments DA.csv`, `returns DA.csv`, `inventory DA.csv`, `products DA.csv`  
**Summary tables (8):** `pb_monthly_summary.csv`, `pb_category_summary.csv`, `pb_state_summary.csv`, `pb_segment_summary.csv`, `pb_payment_summary.csv`, `pb_kpi_summary.csv`, `pb_warehouse_summary.csv`, `pb_return_reasons.csv`

In **Power Query Editor**, fix all Indian date columns:
1. Click the column header (e.g., `order_date` in `orders DA`).
2. Right-click → **Change Type → Using Locale...**
3. **Data Type:** `Date` | **Locale:** `English (India)`. Click **OK**.
4. Repeat for:
   - `orders DA`: `order_date`, `delivered_date`
   - `customers DA`: `registration_date`, `last_login_date`
   - `payments DA`: `payment_date`
   - `returns DA`: `return_date`, `refund_date`
   - `inventory DA`: `last_restocked_date`
   - `products DA`: `launch_date`
5. Ensure numeric columns (`final_amount`, `total_price`, `quantity_available`, `reorder_level`, `total_inventory_value`, `total_spent`, `age`) are **Decimal Number** or **Whole Number**.
6. Click **Close & Apply**.

---

## Step 3: Create the Date Table & Sort Months

1. Go to **Data view** (table icon on left).
2. **Modeling** tab → **New table** → paste the `DateTable` formula from **`Phase4_DAX_Measures_Ishita.txt`** (Section 0) → press **Enter**.
3. While `DateTable` is selected: **Table tools → Mark as date table** → pick `Date` → **OK**.
4. Sort month names chronologically: click `MonthName` column → **Column tools → Sort by column → `MonthNum`**.

---

## Step 4: Configure Model Relationships & Hierarchies

Go to **Model view** (diagram icon on left) and verify/create these exact relationships:

| From Table.Field | To Table.Field | Cardinality | Cross-Filter Direction |
|---|---|---|---|
| `DateTable[Date]` | `'orders DA'[order_date]` | One-to-Many | Single |
| `'customers DA'[customer_id]` | `'orders DA'[customer_id]` | One-to-Many | Single |
| `'orders DA'[order_id]` | `'order_items DA'[order_id]` | One-to-Many | Single |
| `'orders DA'[order_id]` | `'payments DA'[order_id]` | One-to-Many | Single |
| `'orders DA'[order_id]` | `'returns DA'[order_id]` | One-to-Many | Single |
| `'products DA'[product_id]` | `'order_items DA'[product_id]` | One-to-Many | Single |
| `'products DA'[product_id]` | `'inventory DA'[product_id]` | One-to-One | Both |

**Create 3 Drill-Down Hierarchies** (in Model view right-click a field → *Create hierarchy*):
1. **Date Hierarchy** on `DateTable`: `Year` → `Quarter` → `MonthName` → `Date`
2. **Category Hierarchy** on `'products DA'`: `category` → `subcategory` → `product_name`
3. **Geography Hierarchy** on `'orders DA'`: `state` → `city`

---

## Step 5: Create All Enterprise DAX Measures

Open **`Phase4_DAX_Measures_Ishita.txt`** and copy-paste every measure into the corresponding table (right-click table in Data pane → **New measure**).  
Key checks after pasting:
- `GMV Display` = `₹314.74 Cr`
- `Net Revenue Display` = `₹205.39 Cr`
- `AOV Display` = `₹63,198`
- `Cancellation Rate` = `11.99%`
- `Return Rate` = `7.87%` (and `Return Rate PRD` = `30.77%`)
- `Payment Failure Rate` = `3.50%`
- `Fill Rate` = `92.20%` (`Fill Rate Practical` = `99.80%`)

---

## Step 6: Create the 5 Pages & Apply Corporate Shell Backgrounds

Create and rename the **5 exact pages** (double-click page tabs at the bottom):
1. `Revenue Overview`
2. `Category Performance`
3. `Customer Insights`
4. `Operations`
5. `Inventory Alert`

For **each page `N` (`1..5`)**, apply its matching canvas background:
1. Click empty canvas → **Visualizations → Format page (paint roller)**.
2. Expand **Canvas background**:
   - **Image → Browse** → select `assets/pbi_bg_pageN.png` (e.g., `pbi_bg_page1.png` on Page 1).
   - **Image fit:** `Fit`
   - **Transparency:** `0%`
3. Immediately, the deep navy sidebar, IndiaKart logo, active page indicator, shopping trolley illustration, white top header bar, and card boxes appear cleanly aligned!

---

## Step 7: Build the Left Sidebar Navigation (Copy Across All 5 Pages)

On Page 1 (`Revenue Overview`), create 5 transparent navigation buttons directly over the 5 sidebar pills (`x: 20, width: 164, height: 34`):

1. **Insert → Buttons → Blank**.
2. In **Format → Button**:
   - **Style → Text**: ON → type `Revenue Overview` | Font: Segoe UI Semibold, `10pt`, Color: `#FFFFFF`, Alignment: Left
   - **Style → Icon**: optional subtle arrow/dot
   - **Style → Fill**: OFF (the canvas background provides the navy/indigo pill!)
   - **Style → Border**: OFF
   - **Action**: ON → **Type:** `Page navigation` → **Destination:** `Revenue Overview`
   - **Tooltip**: `"Go to Revenue Overview"`
3. Position at `X: 22, Y: 106, W: 160, H: 34`.
4. Duplicate 4 times (`Ctrl+C`, `Ctrl+V`) and position vertically at `Y: 154`, `202`, `250`, `298`, updating each button's **Text** and **Action → Destination**:
   - Button 2: `Category Performance` (`Y: 154`)
   - Button 3: `Customer Insights` (`Y: 202`)
   - Button 4: `Operations` (`Y: 250`)
   - Button 5: `Inventory Alert` (`Y: 298`)
5. Select all 5 buttons (`Ctrl+Click`) → copy (`Ctrl+C`) → paste (`Ctrl+V`) onto Pages 2, 3, 4, and 5! Because the background image already highlights the active pill per page, active-page highlighting works automatically!

> *Test navigation:* Hold `Ctrl` + Click any sidebar button in Power BI Desktop to jump between pages.

---

## Step 8: Build the Top Header, Slicers & "Clear Filters" Button

On **each page**, inside the white top header (`X: 214..1264, Y: 8..58`):

1. **Page Title & Subtitle (Left side of header, `X: 216, Y: 8, W: 310, H: 48`)**:
   - **Text box**: Page name (e.g., `Revenue Overview`, `16pt Segoe UI Bold`, `#1B2A4A`)
   - Right below it (or a tiny transparent Card using `[Active Filters Caption]`): shows live filter state (`Year: All | State: All (18) | Category: All (10)`).
2. **Functional Header Slicers (`X: 540..1130, Y: 10, H: 46`)** — Set each slicer to **Slicer settings → Style: Dropdown** (clean & compact):
   - **Year Slicer**: `DateTable[Year]` (Sync across all 5 pages via **View → Sync slicers**!)
   - **State Slicer**: `'orders DA'[state]` (Sync across Pages 1, 3, 4)
   - **Category Slicer**: `'order_items DA'[category]` (Sync across Pages 1, 2, 4)
   - **Page-specific 4th Slicer**:
     - Page 1: `'orders DA'[channel]` (`App` / `Website` / `Mobile Web`)
     - Page 2: `'products DA'[brand]` or `subcategory`
     - Page 3: `'customers DA'[segment]`
     - Page 4: `'payments DA'[payment_method]`
     - Page 5: `'inventory DA'[warehouse_location]`
3. **Clear All Filters Button (`X: 1150, Y: 14, W: 110, H: 36`)**:
   - First, make sure no slicers are selected on the page.
   - Open **View → Bookmarks** → click **Add** → rename to `Reset Page N` → click the `...` next to the bookmark → **uncheck "Current page"** (so it only resets data filters!) → leave **Data** checked.
   - **Insert → Buttons → Reset** (or Blank button with text `↺ Reset Filters`, Fill `#EEF2FF`, Text `#4F46E5`, Border `#C7D2FE`) → **Action: Bookmark → `Reset Page N`**.

---

## Step 9: Build All 5 Pages (Exact Card Coordinates & Visuals)

> **Pro tip for KPI Cards:** Use Power BI's **Card (new)** visual (or standard Card + Reference label) so each KPI displays the **main figure** + **delta/target comparison** + **conditional color formatting** (`Cancel Rate Color`, `MoM Color`, etc.).

### Page 1: `Revenue Overview`
- **Top KPI Row (`Y: 82..164`, 5 cards, `W: 190` each)**:
  1. **Total GMV**: `[GMV Display]` + Reference label `[MoM Growth Label]` (color via `[MoM Color]`)
  2. **Net Revenue**: `[Net Revenue Display]` + Reference label `[Net Revenue % of GMV]` (`"65.3% of GMV"`)
  3. **Total Orders**: `[Total Orders]` + Reference label `[Orders MoM %]`
  4. **Average Order Value**: `[AOV Display]` + Reference label `[AOV MoM %]`
  5. **Cancellation Rate**: `[Cancellation Rate]` + Reference label `[Cancellation Rate Label]` (color via `[Cancel Rate Color]`)
- **Middle Left (`X: 222, Y: 186, W: 632, H: 254`)**: **Line and clustered column chart** — X-axis: `Date Hierarchy` (enables Year → Quarter → Month drill-down!), Column Y-axis: `[Total GMV]`, Line Y-axis: `[Total Orders]`. Title: `Monthly GMV & Order Volume (Drill-Down Enabled)`.
- **Middle Right (`X: 880, Y: 186, W: 378, H: 254`)**: **Stacked bar chart (horizontal)** — Y-axis: `Geography Hierarchy` (`state` → `city` drill-down!), X-axis: `[Total GMV]`, Filter: Top 10 States by `[Total GMV]`. Title: `Top 10 States & Cities by GMV`.
- **Bottom Left (`X: 222, Y: 464, W: 632, H: 236`)**: **Clustered column chart** — X-axis: `DateTable[MonthName]` (sorted by `MonthNum`), Y-axis: `[Total GMV]`, Legend: `DateTable[Year]`. Title: `Year-over-Year Monthly Revenue Comparison`.
- **Bottom Right (`X: 880, Y: 464, W: 378, H: 236`)**: **Key Insights Text Box** — Title: `Key Business Insights`:
  - *"GMV reached ₹314.74 Cr across 50,000 orders, with ₹205.39 Cr (65.3%) realised as Net Revenue."*
  - *"Revenue is flat YoY (-2.4%) with only mild ~5% uplift in Oct–Nov; UP & Maharashtra drive 35% of sales."*

---

### Page 2: `Category Performance`
- **Top KPI Row (`Y: 82..164`, 4 cards)**:
  1. **Top Category**: `'order_items DA'[category]` (First, sorted Top 1 by `[Category Revenue]`) + `"Electronics"`
  2. **Electronics Share**: `[Category Share %]` (Visual filter `category = Electronics`, color via `[Category Risk Color]`) → `57.41%`
  3. **Item Return Rate**: `[Item Return Rate %]` → highlights even category spread
  4. **Item-Linked Orders**: `DISTINCTCOUNT('order_items DA'[order_id])` → `39,929 (~80% coverage)`
- **Middle Left (`X: 222, Y: 186, W: 392, H: 258`)**: **Stacked bar chart** — Y-axis: `Category Hierarchy` (`category` → `subcategory` → `product_name` drill-down!), X-axis: `[Category Revenue]`. Title: `Revenue by Category (Click to Drill Down)`.
- **Middle Center (`X: 640, Y: 186, W: 280, H: 258`)**: **Donut chart** — Legend: `'order_items DA'[category]`, Values: `[Category Revenue]`. Title: `Category Revenue Share (%)`.
- **Middle Right (`X: 946, Y: 186, W: 312, H: 258`)**: **Clustered bar chart** — Y-axis: `'order_items DA'[category]`, X-axis: `[Item Return Rate %]`. Title: `Return Rate by Category (%)`. *(Required by PRD!)*
- **Bottom Left (`X: 222, Y: 468, W: 652, H: 232`)**: **Table visual** — Columns: `product_name`, `category`, `subcategory`, `[Category Revenue]`, `SUM('order_items DA'[quantity])`, `[Item Return Rate %]`. Apply Top 10 filter on `product_name` by `[Category Revenue]`. Title: `Top 10 Products by Revenue`.
- **Bottom Right (`X: 900, Y: 468, W: 358, H: 232`)**: **Key Insights Text Box**:
  - *"Electronics generates 57.4% of item revenue — near the 60% single-category concentration risk threshold."*
  - *"Bottom 4 categories contribute < 4% combined. Note: category data covers ~80% of orders (10,071 orders lack item rows)."*

---

### Page 3: `Customer Insights`
- **Top KPI Row (`Y: 82..164`, 4 cards)**:
  1. **Total Customers**: `[Total Customers]` (`10,000`)
  2. **Active Customers**: `[Active Customers]` (`9,543`, notes `457` zero-order accounts)
  3. **Avg CLV**: `[CLV Display]` (`₹3.15 L` overall / `₹5.33 L` when Premium selected)
  4. **Avg Orders / Customer**: `AVERAGE('customers DA'[total_orders])`
- **Middle Left (`X: 222, Y: 186, W: 292, H: 254`)**: **Donut chart** — Legend: `'customers DA'[segment]`, Values: `[Total Customers]`. Title: `Customer Segment Breakdown`.
- **Middle Center (`X: 540, Y: 186, W: 334, H: 254`)**: **Clustered column chart** — X-axis: `'customers DA'[segment]`, Y-axis: `[Avg CLV]`. Title: `Avg CLV by Segment (Premium = 1.47x Regular)`.
- **Middle Right (`X: 900, Y: 186, W: 358, H: 254`)**: **Area / Line chart** — X-axis: `'customers DA'[registration_date]` (Year-Month), Y-axis: `[New Customers Registered]`. Title: `New Customers Registered per Month`. *(Required by PRD!)*
- **Bottom Left (`X: 222, Y: 464, W: 362, H: 236`)**: **Map (Bubble Map)** — Use `pb_state_summary`: Location = `state`, Latitude = `latitude`, Longitude = `longitude`, Bubble size = `revenue`, Filter = Top 10 States. Title: `Top 10 States Revenue Map`. *(Required by PRD!)*
- **Bottom Center (`X: 610, Y: 464, W: 324, H: 236`)**: **Clustered column chart** — X-axis: `'customers DA'[age]` (Right-click → **New group → Bin size: 5**), Y-axis: `[Total Customers]`. Title: `Customer Age Distribution`.
- **Bottom Right (`X: 960, Y: 464, W: 298, H: 236`)**: **Key Insights Text Box**:
  - *"Premium customers (15% of base) average ₹5.33L CLV (1.47x Regular vs expected 3x); Regular (40%) drives 47% of lifetime spend."*
  - *"UP and Maharashtra lead geographic demand with strong Tier 2/3 penetration."*

---

### Page 4: `Operations`
- **Top KPI Row (`Y: 82..164`, 4 cards)**:
  1. **Cancellation Rate**: `[Cancellation Rate]` (`11.99%`, conditional color `[Cancel Rate Color]` → Red, Target `< 10%`)
  2. **Return Rate (Status)**: `[Return Rate]` (`7.87%`, conditional color `[Return Rate Color]` → Green, Target `< 8%`; note PRD formula `30.77%` in tooltip)
  3. **Payment Failure Rate**: `[Payment Failure Rate]` (`3.50%`, conditional color `[PFR Color]` → Red, Target `< 2%`)
  4. **Avg Delivery Time**: `[Avg Delivery Days]` (in days)
- **Middle Left (`X: 222, Y: 186, W: 312, H: 254`)**: **Funnel chart** — Category: `'orders DA'[status]`, Values: `[Total Orders]`. Title: `Order Status Funnel`. *(Required by PRD!)*
- **Middle Center (`X: 560, Y: 186, W: 334, H: 254`)**: **Line and clustered column chart** — X-axis: `pb_payment_summary[payment_method]`, Column Y: `transactions`, Line Y: `failure_rate` (add Analytics constant line at `2%`). Title: `Payment Method Usage & Failure Rate`. *(Required by PRD!)*
- **Middle Right (`X: 920, Y: 186, W: 338, H: 254`)**: **Stacked bar chart (horizontal)** — Y-axis: `'returns DA'[reason]`, X-axis: `COUNTROWS('returns DA')`. Title: `Return Reason Analysis`. *(Required by PRD!)*
- **Bottom Left (`X: 222, Y: 464, W: 632, H: 236`)**: **Line chart** — X-axis: `DateTable[YearMonth]`, Y-axis: `[Cancellation Rate]`, plus **Analytics → Constant line = `10`** (dashed Red, Target `< 10%`). Title: `Monthly Cancellation Rate vs 10% Target`.
- **Bottom Right (`X: 880, Y: 464, W: 378, H: 236`)**: **Key Insights Text Box**:
  - *"Cancellation (11.99%) and Payment Failure (3.50%) both miss targets evenly across channels & gateways — indicating systemic checkout/buyer-intent issues."*
  - *"Status return rate is 7.87% (healthy), while 1,740 return records exist on non-delivered orders (inflating PRD rate to 30.77%)."*

---

### Page 5: `Inventory Alert`
- **Top KPI Row (`Y: 82..164`, 4 cards)**:
  1. **Inventory Fill Rate**: `[Fill Rate]` (`92.20%`, conditional color `[Fill Rate Color]`, Target `> 95%`)
  2. **Practical Availability**: `[Fill Rate Practical]` (`99.80%` incl. Low Stock)
  3. **Low Stock / OOS SKUs**: `[Low Stock SKUs]` (`76 Low Stock | 2 Out of Stock`)
  4. **Total Inventory Value**: `[Inventory Value Display]`
- **Middle Left (`X: 222, Y: 186, W: 262, H: 248`)**: **Gauge visual** — Value: `[Fill Rate]`, Min: `0`, Max: `100`, Target: `95`. Title: `Fill Rate vs 95% Target`.
- **Middle Center (`X: 510, Y: 186, W: 304, H: 248`)**: **Clustered column chart** — X-axis: `'inventory DA'[status]`, Y-axis: `COUNTROWS('inventory DA')`, Colors: In Stock `#16A34A`, Low Stock `#F59E0B`, Out of Stock `#DC2626`. Title: `Stock Status Summary`. *(Required by PRD!)*
- **Middle Right (`X: 840, Y: 186, W: 418, H: 248`)**: **100% Stacked / Clustered bar chart** — Y-axis: `'inventory DA'[warehouse_location]`, X-axis: `COUNTROWS('inventory DA')`, Legend: `'inventory DA'[status]`. Title: `Warehouse Stock Distribution (6 Hubs)`. *(Required by PRD!)*
- **Bottom Left (`X: 222, Y: 458, W: 632, H: 242`)**: **Table visual** — Filter: `'inventory DA'[status]` in `{"Low Stock", "Out of Stock"}`, Columns: `'products DA'[product_id]`, `'products DA'[product_name]`, `'products DA'[category]`, `'inventory DA'[warehouse_location]`, `'inventory DA'[quantity_available]`, `'inventory DA'[reorder_level]`, `'inventory DA'[status]`. Sort by `quantity_available` ascending. Title: `Low Stock & Out of Stock Reorder Action List`. *(Required by PRD!)*
- **Bottom Right (`X: 880, Y: 458, W: 378, H: 242`)**: **Key Insights Text Box**:
  - *"Strict Fill Rate is 92.2% (below 95% target), though practical stock availability is 99.8% with only 2 Automotive SKUs Out of Stock."*
  - *"76 Low Stock items across the 6 fulfillment centers require immediate replenishment triggers."*

---

## Step 10: Custom Report Tooltips & Drill-Through (Enterprise Polish)

1. **Custom Tooltip Page**:
   - Create a temporary hidden page named `Tooltip - Category` (right-click tab → **Hide Page**).
   - **Format page → Page information → Allow use as tooltip: ON**; **Canvas settings → Type: Tooltip (`320×240`)**.
   - Add 3 mini cards: `[Total GMV]`, `[Total Orders]`, `[Cancellation Rate]`, and `[Return Rate]`.
   - On Page 1 & Page 2 bar charts, set **Format → General → Tooltips → Page: `Tooltip - Category`**. Hovering any bar now shows rich multi-metric executive context!
2. **Drill-Through**:
   - On `Category Performance` or `Operations`, drag `'order_items DA'[category]` into the **Drill through** well in the Visualizations pane (right-click any category bar on Page 1/2 → **Drill through** to jump directly to filtered details!).
3. **Configure Visual Interactions**:
   - **Format → Edit interactions** → ensure KPI cards filter cleanly and bar charts **Cross-filter** (funnel icon) instead of partial highlight when clicking categories or states.
4. **Save** as `Phase4_Dashboard_Ishita.pbix`.

---
*Upgraded Enterprise Build Guide — IndiaKart E-Commerce Analytics Project.*
