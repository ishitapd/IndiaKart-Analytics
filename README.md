# 🛒 IndiaKart E-Commerce Analytics Project

![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python&logoColor=white)
![Pandas](https://img.shields.io/badge/Pandas-Data%20Analysis-150458?logo=pandas)
![Power BI](https://img.shields.io/badge/Power%20BI-Dashboard-F2C811?logo=powerbi)
![SQL](https://img.shields.io/badge/SQL-SQLite-003B57?logo=sqlite)
![Streamlit](https://img.shields.io/badge/Streamlit-Live%20Dashboard-FF4B4B?logo=streamlit&logoColor=white)
![Status](https://img.shields.io/badge/Status-Complete-brightgreen)

### 🚀 [Live Interactive Dashboard →](https://ishitapd.github.io/IndiaKart-Analytics/)
> *Click above to explore the live 5-page interactive IndiaKart dashboard (hosted directly on GitHub Pages)*

End-to-end data analytics project for **IndiaKart**, an Indian e-commerce marketplace. Analysed **216,200+ records** across **8 tables** covering **24 months** of sales data (Jun 2023 – Jun 2025).

> **Role:** Data Analyst Intern | **Audience:** Non-technical management (CEO)

---

## 📊 Dashboard Preview

<!-- Add screenshots of your Power BI dashboard here after building -->
<!-- ![Revenue Overview](screenshots/page1_revenue.png) -->
<!-- ![Category Performance](screenshots/page2_category.png) -->

*Dashboard built in Power BI Desktop with custom Indigo Light theme.*

---

## 🔑 Key Findings

| KPI | Value | Target | Status |
|-----|-------|--------|--------|
| GMV | ₹314.74 Cr | — | 📊 Tracking |
| Net Revenue | ₹205.39 Cr | — | 65.3% of GMV |
| AOV | ₹63,198 | — | 📊 Tracking |
| Cancellation Rate | 11.99% | < 10% | ❌ Exceeds |
| Return Rate | 7.87% | < 8% | ✅ Within |
| Payment Failure Rate | 3.50% | < 2% | ❌ Exceeds |
| Electronics Concentration | 57.41% | < 60% | ⚠️ Near risk |
| Inventory Fill Rate | 92.20% | > 95% | ❌ Below |

### Top 3 Insights
1. **Revenue has stalled** — YoY growth is -2.4%. No seasonal spikes, even during Diwali.
2. **Cancellation rate exceeds target** — 11.99% is uniform across all channels, payment methods, and shipping partners — pointing to customer-side factors.
3. **57% revenue dependency on Electronics** — one supply chain disruption could impact half the business.

---

## 📁 Project Structure

```
IndiaKart-Analytics/
│
├── 📓 Phase1_DataCleaning_Ishita.ipynb    # Data profiling, validation, cleaning
├── 📓 Phase2_EDA_Ishita.ipynb             # 10 charts with observations
├── 📓 Phase3_KPIs_Ishita.ipynb            # KPIs, SQL validation, management Qs
│
├── 📊 Phase4_Dashboard_Ishita.pbix        # Power BI dashboard (5 pages)
├── 🎨 IndiaKart_Theme_Ishita.json         # Corporate Power BI theme
├── 📐 Phase4_DAX_Measures_Ishita.txt      # Enterprise DAX measures with explanations
├── 📖 Phase4_Dashboard_Guide_Ishita.md    # Step-by-step corporate build guide
├── 🖼️ assets/                             # IndiaKart logo, trolley art, 5 PBI page frames
│
├── 🚀 streamlit_app.py                    # Redesigned 5-page live Streamlit dashboard
├── 📂 app_pages/                          # Modular 5-page dashboard views
├── 📂 utils/dashboard_ui.py               # Shared cached loader & cross-filtering engine
│
├── 📄 Phase4_Report_ishita.docx           # CEO management report (2-3 pages)
├── 📋 Phase4_Report_TraceTable_ishita.csv  # Number traceability table
│
├── 🔧 Phase3_SQL_Corrected_Ishita.sql     # 12 corrected SQL queries
├── 📊 data_dictionary __ fin.md           # Data dictionary
├── 📊 schema_and_sql final internmo.sql   # Original SQL schema
│
├── 🖼️ chart01_monthly_order_volume.png    # EDA charts (10 + cohort heatmap)
├── 🖼️ chart02_monthly_revenue_yoy.png
├── 🖼️ ...
├── 🖼️ chart10_aov_by_segment.png
├── 🖼️ chart_cohort_retention_heatmap.png
│
├── 📊 *.csv                               # Raw data CSVs (8 tables, 216K+ records)
├── 📊 pb_*_summary.csv                    # Power BI summary tables (8 files)
│
├── 📊 *_cleaned.csv                       # 8 cleaned data files
├── requirements.txt
└── README.md
```

---

## 🛠️ Tech Stack

| Tool | Purpose |
|------|---------|
| **Python 3** | Data cleaning, analysis, KPI calculations |
| **Pandas / NumPy** | Data manipulation and computation |
| **Matplotlib / Seaborn** | Chart generation (10 EDA charts + cohort heatmap) |
| **SQLite** | SQL cross-validation of KPIs |
| **Power BI Desktop** | Interactive 5-page dashboard |
| **Streamlit + Plotly** | Deployed live web dashboard |
| **python-docx** | Automated report generation |

---

## 📈 Phases

### Phase 1: Data Cleaning & Quality Check
- Profiled all 8 tables (50,000 orders, 100,000 items, 10,000 customers)
- Validated referential integrity across 7 foreign key relationships
- Identified and documented 7 data quality issues
- Created cleaned CSVs with derived columns (`is_high_value_order`, `delivery_days`, etc.)

### Phase 2: Exploratory Data Analysis
- Created 10 publication-ready charts with consistent Indigo/Teal/Amber theme
- Key observations: flat revenue trend, Electronics dominance, UPI as top payment method

### Phase 3: KPI Calculations
- Computed 10 business KPIs with targets and pass/fail assessment
- Corrected 12 SQL queries (original had MySQL-only syntax, join bugs)
- Cross-validated all KPIs: Python (Pandas) vs SQL (SQLite) — **100% match**
- Answered 6 management questions with data evidence
- Bonus: Cohort retention analysis showing ~20-25% Month 1 retention

### Phase 4: Dashboard & Report
- **Dashboard:** 5-page Power BI dashboard (Revenue, Categories, Customers, Operations, Inventory)
- **Report:** CEO-ready management report with Top 3 Findings, Risks, Opportunities, and 5 actionable Recommendations
- Full traceability: every number in the report maps to a notebook cell

---

## 🚀 How to Run

1. **Clone the repo:**
   ```bash
   git clone https://github.com/ishitapd/IndiaKart-Analytics.git
   cd IndiaKart-Analytics
   ```

2. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

3. **Run the live Streamlit dashboard locally:**
   ```bash
   streamlit run streamlit_app.py
   ```
   *(All 8 raw CSV datasets are included in the repository so the app runs out of the box.)*

4. **Run the analysis notebooks (optional, in order):**
   ```
   Phase1_DataCleaning_Ishita.ipynb → Phase2_EDA_Ishita.ipynb → Phase3_KPIs_Ishita.ipynb
   ```

5. **Open the Power BI dashboard:**
   - Open `Phase4_Dashboard_Ishita.pbix` in Power BI Desktop
   - Or explore the build steps in `Phase4_Dashboard_Guide_Ishita.md`

---

## 📊 Management Questions Answered

| # | Question | Answer |
|---|----------|--------|
| 1 | Which categories drive revenue? | Electronics 57.4%, Sports & Fitness 17.4%. Bottom 4 categories < 4% combined. |
| 2 | Are cancellations too high? | Yes — 11.99% (target < 10%). Uniform across channels — likely customer-side. |
| 3 | Most valuable customer segments? | Premium (₹5.33L CLV, 15% of base). Regular (40%) is the volume backbone. |
| 4 | Seasonal patterns? | No strong seasonality. Diwali shows only ~5% uplift. |
| 5 | Biggest markets? | UP (₹59.2 Cr) + Maharashtra (₹50.3 Cr) = 35% of revenue. |
| 6 | Is the return rate healthy? | 7.87% (status-based) is borderline OK. Spread evenly across categories. |

---

## 👩‍💻 Author

**Ishita** — Data Analyst Intern at IndiaKart  
*This project was completed as part of an internship analytics assignment.*

---

## 📜 License

This project is for educational/internship purposes. Data is synthetic.
