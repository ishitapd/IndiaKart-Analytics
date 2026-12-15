# IndiaKart E-Commerce Analytics

[![Live Dashboard](https://img.shields.io/badge/Live%20Dashboard-GitHub%20Pages-4F46E5?style=for-the-badge&logo=github)](https://ishitapd.github.io/IndiaKart-Analytics/)
![Python](https://img.shields.io/badge/Python-3.x-3776AB?style=for-the-badge&logo=python&logoColor=white)
![SQLite](https://img.shields.io/badge/SQL-SQLite-003B57?style=for-the-badge&logo=sqlite&logoColor=white)
![Power BI](https://img.shields.io/badge/Power%20BI-Desktop-F2C811?style=for-the-badge&logo=powerbi&logoColor=black)
![Streamlit](https://img.shields.io/badge/Streamlit-Plotly-FF4B4B?style=for-the-badge&logo=streamlit&logoColor=white)

> **Live Interactive Dashboard:** **[https://ishitapd.github.io/IndiaKart-Analytics/](https://ishitapd.github.io/IndiaKart-Analytics/)**  
> *Explore all 5 pages with cross-page multi-filter slicing (`Year`, `State`, `Category`, `Segment`, `Payment`, `Order Status`) and zero page scrolling.*

---

## Project Overview

End-to-end e-commerce business intelligence project analyzing **216,200+ records** across **8 relational tables** covering 24 months of marketplace transactions (**June 2023 – June 2025**) for **IndiaKart**.

The project covers the full analytics lifecycle—from data profiling and cleaning in Python, exploratory visualization, SQLite query cross-validation, and cohort retention analysis to a 5-page executive Power BI / web dashboard and CEO management report.

### Executive KPI Summary

| Business KPI | Observed Value | Benchmark / Target | Status |
|---|---:|---:|---|
| **Gross Merchandise Value (GMV)** | ₹314.74 Cr | Tracking | Baseline across 50,000 orders |
| **Net Revenue (Delivered)** | ₹205.39 Cr | Tracking | 65.3% of GMV (32,499 orders) |
| **Average Order Value (AOV)** | ₹63,198 | Tracking | Flat across customer tiers |
| **Order Cancellation Rate** | 11.99% | < 10.00% | Exceeds target (+1.99 pp) |
| **Order Return Rate (Status)** | 7.87% | < 8.00% | Within target |
| **Payment Failure Rate** | 3.50% | < 2.00% | Exceeds target (+1.50 pp) |
| **Top Category Share (Electronics)** | 57.41% | < 60.00% | Near concentration threshold |
| **Inventory Fill Rate (Strict)** | 92.20% | > 95.00% | Below target (78 reorder SKUs) |

---

## Live 5-Page Dashboard Preview

All 5 pages share a synchronized 6-slicer header bar (`Year`, `State`, `Category`, `Segment`, `Payment`, `Order Status`), dynamic KPI cards, interactive Plotly visualizations, and data-driven business insights.

### 1. Revenue Overview
Tracks topline GMV (`₹314.74 Cr`), realised Net Revenue (`₹205.39 Cr`), Order Volume (`50,000`), AOV (`₹63,198`), monthly/quarterly/yearly trends, top 10 state & city markets, and Year-over-Year seasonality.

![Revenue Overview](screenshots/01_revenue_overview.png)

### 2. Category Performance
Evaluates category concentration (`Electronics` at `57.4%`), subcategory drill-downs, category-level return rates (`~19.7%–21.5%` across item-linked orders), and top 10 revenue-generating SKUs.

![Category Performance](screenshots/02_category_performance.png)

### 3. Customer Insights
Analyzes customer segments (`Budget`, `New`, `Regular`, `Premium`, `Inactive`), Customer Lifetime Value (`₹5.33 L` Premium vs `₹3.62 L` Regular), monthly signups, age demographics, and an India state-level revenue map.

![Customer Insights](screenshots/03_customer_insights.png)

### 4. Operations
Diagnoses fulfillment leakage across the order funnel, payment gateway failure rates (`3.50%` overall vs `<2%` target), return reasons, and monthly/channel/courier cancellation trends (`11.99%`).

![Operations](screenshots/04_operations.png)

### 5. Inventory Alert
Monitors 1,000 SKUs across 6 regional fulfillment hubs (`Mumbai-WH1` through `Kolkata-WH6`), strict fill rate (`92.2%` vs `95%` target), and an actionable reorder table covering 76 Low Stock and 2 Out of Stock SKUs.

![Inventory Alert](screenshots/05_inventory_alert.png)

---

## How the Project Was Built (4-Phase Workflow)

### Phase 1 — Data Profiling & Cleaning ([`notebooks/Phase1_DataCleaning_Ishita.ipynb`](notebooks/Phase1_DataCleaning_Ishita.ipynb))
- Loaded and audited all 8 CSV tables (`orders`, `order_items`, `customers`, `products`, `payments`, `returns`, `inventory`, `suppliers`).
- Parsed `DD-MM-YYYY` dates, validated 7 foreign-key relationships, and flagged 312 high-value outlier orders.
- Documented key dataset anomalies (e.g., ~10,071 orders missing `order_items` rows, ~1,740 return records linked to non-delivered orders, and ~20% of orders preceding customer registration dates).

### Phase 2 — Exploratory Data Analysis ([`notebooks/Phase2_EDA_Ishita.ipynb`](notebooks/Phase2_EDA_Ishita.ipynb))
- Generated 10 visual analyses in [`reports/charts/`](reports/charts/) covering monthly volume, YoY revenue, category concentration, order statuses, state markets, customer segments, payment methods, age distribution, return reasons, and segment AOV.
- Identified non-seasonal demand (~5% Diwali uplift in Oct–Nov, flat `-2.4%` YoY revenue) and uniform cancellation behavior across couriers and channels.

### Phase 3 — KPI Engineering, SQL Validation & Cohorts ([`notebooks/Phase3_KPIs_Ishita.ipynb`](notebooks/Phase3_KPIs_Ishita.ipynb))
- Computed all 10 core business KPIs in Python and cross-validated every calculation in SQLite using 12 corrected analytical queries in [`sql/Phase3_SQL_Corrected_Ishita.sql`](sql/Phase3_SQL_Corrected_Ishita.sql) (`100%` match between Pandas and SQL).
- Built a monthly cohort retention heatmap (`~20%–25%` Month-1 retention) and answered 6 management questions with supporting evidence.

### Phase 4 — Executive Dashboard & Management Report
- **Power BI Dashboard:** Built a 5-page interactive report ([`powerbi/Phase4_Dashboard_Ishita.pbix`](powerbi/Phase4_Dashboard_Ishita.pbix)) styled with [`IndiaKart_Theme_Ishita.json`](powerbi/IndiaKart_Theme_Ishita.json) and custom DAX measures ([`Phase4_DAX_Measures_Ishita.txt`](powerbi/Phase4_DAX_Measures_Ishita.txt)).
- **Live Web App:** Built a 5-page Streamlit + Plotly dashboard ([`streamlit_app.py`](streamlit_app.py)) and published an interactive zero-scroll static web build live on **[GitHub Pages](https://ishitapd.github.io/IndiaKart-Analytics/)**.
- **Executive Report:** Authored the CEO-ready summary in [`reports/Phase4_Report_Ishita.docx`](reports/Phase4_Report_Ishita.docx) backed by [`Phase4_Report_TraceTable_Ishita.csv`](reports/Phase4_Report_TraceTable_Ishita.csv) tracing every reported figure back to its exact analysis notebook cell.

---

## Repository Structure

```text
IndiaKart-Analytics/
├── data/                                  # Raw CSV tables (8 files) & data dictionary
│   ├── customers DA.csv
│   ├── inventory DA.csv
│   ├── order_items DA.csv
│   ├── orders DA.csv
│   ├── payments DA.csv
│   ├── products DA.csv
│   ├── returns DA.csv
│   ├── suppliers DA.csv
│   └── data_dictionary.md
├── notebooks/                             # End-to-end Python notebooks
│   ├── Phase1_DataCleaning_Ishita.ipynb
│   ├── Phase2_EDA_Ishita.ipynb
│   └── Phase3_KPIs_Ishita.ipynb
├── sql/                                   # Database schema & validated SQLite KPI queries
│   ├── schema_original.sql
│   └── Phase3_SQL_Corrected_Ishita.sql
├── powerbi/                               # Power BI workbook, JSON theme & DAX measures
│   ├── Phase4_Dashboard_Ishita.pbix
│   ├── IndiaKart_Theme_Ishita.json
│   └── Phase4_DAX_Measures_Ishita.txt
├── reports/                               # CEO management report, traceability & EDA plots
│   ├── Phase4_Report_Ishita.docx
│   ├── Phase4_Report_TraceTable_Ishita.csv
│   └── charts/                            # 10 EDA PNGs + cohort retention heatmap
├── screenshots/                           # Live 5-page dashboard captures
│   ├── 01_revenue_overview.png
│   ├── 02_category_performance.png
│   ├── 03_customer_insights.png
│   ├── 04_operations.png
│   └── 05_inventory_alert.png
├── app_pages/                             # Modular Streamlit page views (p1–p5)
├── utils/                                 # Shared data loader & cross-filtering logic
├── assets/                                # IndiaKart logo, mark & sidebar illustration
├── .streamlit/                            # Corporate Indigo/Navy theme configuration
├── streamlit_app.py                       # Streamlit entry point
├── requirements.txt                       # Python dependencies
└── README.md
```

*(Note: The live static web bundle deployed to GitHub Pages lives cleanly on the `gh-pages` branch.)*

---

## Running Locally

1. **Clone the repository**
   ```bash
   git clone https://github.com/ishitapd/IndiaKart-Analytics.git
   cd IndiaKart-Analytics
   ```

2. **Install Python dependencies**
   ```bash
   pip install -r requirements.txt
   ```

3. **Launch the interactive Streamlit dashboard**
   ```bash
   streamlit run streamlit_app.py
   ```

4. **Re-run analysis notebooks (optional)**
   Open and run `notebooks/Phase1_DataCleaning_Ishita.ipynb` → `Phase2_EDA_Ishita.ipynb` → `Phase3_KPIs_Ishita.ipynb` in order.

5. **Open the Power BI workbook**
   Open `powerbi/Phase4_Dashboard_Ishita.pbix` in Power BI Desktop.

---

## Author

**Ishita Prasad** — Data Analyst Intern  
GitHub: [@ishitapd](https://github.com/ishitapd) · Live Dashboard: [IndiaKart Analytics](https://ishitapd.github.io/IndiaKart-Analytics/)
