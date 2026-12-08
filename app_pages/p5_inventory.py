"""Page 5: Inventory Alert — Fill Rate, Stock Status, Warehouse Distribution & Reorder List."""
import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

from utils.dashboard_ui import (
    INDIGO, TEAL, AMBER, SAFFRON, RED, GREEN, NAVY, COLORS,
    load_all_data, get_filtered_data, render_top_header, style_plotly,
)

raw = load_all_data()
render_top_header(
    raw,
    "Inventory Alert",
    "Warehouse stock distribution across 6 hubs, SKU fill rate against 95% target, and reorder triggers",
    icon=":material/inventory_2:",
)
f = get_filtered_data(raw)
inventory = f["inventory"]
products = f["products"]

if inventory.empty:
    st.warning("No inventory records match the active category filter.")
    st.stop()

# Optional page-level warehouse slicer
warehouses = sorted(inventory["warehouse_location"].unique().tolist())
sel_wh = st.pills("Filter warehouse hub", warehouses, selection_mode="multi", key="p5_wh_pills")
if sel_wh:
    inventory = inventory[inventory["warehouse_location"].isin(sel_wh)]

total_sku = len(inventory)
in_stock = int((inventory["status"] == "In Stock").sum())
low_stock = int((inventory["status"] == "Low Stock").sum())
oos = int((inventory["status"] == "Out of Stock").sum())
fill_rate = (in_stock / total_sku * 100) if total_sku > 0 else 0
practical_fill = ((in_stock + low_stock) / total_sku * 100) if total_sku > 0 else 0
inv_value_cr = inventory["total_inventory_value"].sum() / 1e7

# ─── Row 1: 4 Corporate KPI Cards ───
c1, c2, c3, c4 = st.columns(4)
with c1:
    st.metric(
        "Fill Rate (In Stock)",
        f"{fill_rate:.1f}%",
        delta=f"{fill_rate - 95:+.1f} pp vs 95% target",
        delta_color="inverse" if fill_rate < 95 else "normal",
        border=True,
    )
with c2:
    st.metric(
        "Practical Availability",
        f"{practical_fill:.1f}%",
        delta="In Stock + Low Stock SKUs",
        delta_color="off",
        border=True,
    )
with c3:
    st.metric(
        "Reorder Alerts",
        f"{low_stock + oos} SKUs",
        delta=f"{low_stock} Low Stock · {oos} Out of Stock",
        delta_color="inverse" if oos > 0 else "off",
        border=True,
    )
with c4:
    st.metric(
        "Total Inventory Value",
        f"₹{inv_value_cr:.2f} Cr",
        delta=f"{inventory['quantity_available'].sum():,} sellable units",
        delta_color="off",
        border=True,
    )

# ─── Row 2: Fill Rate Gauge + Stock Status Breakdown + Warehouse Distribution (PRD!) ───
col1, col2, col3 = st.columns([3, 3, 5])

with col1:
    with st.container(border=True):
        st.markdown("**Fill Rate vs 95% Target**")
        fig_g = go.Figure(
            go.Indicator(
                mode="gauge+number+delta",
                value=fill_rate,
                number={"suffix": "%", "valueformat": ".1f"},
                delta={"reference": 95, "increasing": {"color": GREEN}, "decreasing": {"color": RED}},
                gauge={
                    "axis": {"range": [0, 100]},
                    "bar": {"color": INDIGO},
                    "steps": [
                        {"range": [0, 80], "color": "#FEE2E2"},
                        {"range": [80, 95], "color": "#FEF3C7"},
                        {"range": [95, 100], "color": "#DCFCE7"},
                    ],
                    "threshold": {"line": {"color": RED, "width": 3}, "thickness": 0.8, "value": 95},
                },
            )
        )
        style_plotly(fig_g, height=240, show_legend=False)
        fig_g.update_layout(margin=dict(l=18, r=18, t=24, b=12))
        st.plotly_chart(fig_g)

with col2:
    with st.container(border=True):
        st.markdown("**Stock Status Summary**")
        st_df = inventory["status"].value_counts().reset_index()
        st_df.columns = ["Status", "SKUs"]
        fig_st = px.bar(
            st_df,
            x="Status",
            y="SKUs",
            color="Status",
            text="SKUs",
            color_discrete_map={"In Stock": GREEN, "Low Stock": AMBER, "Out of Stock": RED},
        )
        fig_st.update_traces(textposition="outside")
        style_plotly(fig_st, height=240, show_legend=False)
        fig_st.update_layout(xaxis_title="", yaxis=dict(range=[0, st_df["SKUs"].max() * 1.18]))
        st.plotly_chart(fig_st)

with col3:
    with st.container(border=True):
        st.markdown("**Warehouse Stock Distribution (6 Hubs)**")
        wh_df = (
            inventory.groupby(["warehouse_location", "status"])["product_id"]
            .count()
            .reset_index()
            .rename(columns={"product_id": "SKUs"})
        )
        fig_wh = px.bar(
            wh_df,
            y="warehouse_location",
            x="SKUs",
            color="status",
            orientation="h",
            barmode="stack",
            color_discrete_map={"In Stock": GREEN, "Low Stock": AMBER, "Out of Stock": RED},
            labels={"warehouse_location": "", "status": "Status"},
        )
        style_plotly(fig_wh, height=240, show_legend=True)
        fig_wh.update_layout(legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1))
        st.plotly_chart(fig_wh)

# ─── Row 3: Actionable Low/Out of Stock Table + Insights ───
bot_left, bot_right = st.columns([3, 2])

with bot_left:
    with st.container(border=True):
        st.markdown("**Low Stock & Out of Stock Reorder Action List**")
        alert_df = (
            inventory[inventory["status"].isin(["Out of Stock", "Low Stock"])]
            .merge(products[["product_id", "product_name", "category", "brand"]], on="product_id", how="left")
            .copy()
        )
        alert_df["shortfall"] = (alert_df["reorder_level"] - alert_df["quantity_available"]).clip(lower=0)
        alert_df = alert_df.sort_values(["quantity_available", "shortfall"], ascending=[True, False])

        st.dataframe(
            alert_df[
                [
                    "product_id",
                    "product_name",
                    "category",
                    "warehouse_location",
                    "status",
                    "quantity_available",
                    "reorder_level",
                    "reorder_quantity",
                    "shortfall",
                ]
            ],
            column_config={
                "product_id": st.column_config.TextColumn("SKU ID"),
                "product_name": st.column_config.TextColumn("Product"),
                "category": st.column_config.TextColumn("Category"),
                "warehouse_location": st.column_config.TextColumn("Warehouse"),
                "status": st.column_config.TextColumn("Status"),
                "quantity_available": st.column_config.NumberColumn("Available", format="%d"),
                "reorder_level": st.column_config.NumberColumn("Reorder Lvl", format="%d"),
                "reorder_quantity": st.column_config.NumberColumn("Reorder Qty", format="%d"),
                "shortfall": st.column_config.NumberColumn("Shortfall", format="%d"),
            },
            hide_index=True,
            height=220,
        )

with bot_right:
    with st.container(border=True):
        st.markdown("**Key Business Insights**")
        oos_names = (
            inventory[inventory["status"] == "Out of Stock"]
            .merge(products[["product_id", "product_name"]], on="product_id", how="left")["product_name"]
            .tolist()
        )
        oos_txt = ", ".join(oos_names) if oos_names else "None in current selection"
        st.markdown(f"""
- :orange-badge[Strict Fill Rate] **{fill_rate:.1f}%** misses the **> 95% strict target**, though practical availability (including Low Stock) is **{practical_fill:.1f}%**.
- :red-badge[Stockout Alert] **{oos}** Out-of-Stock SKU(s): **{oos_txt}**.
- :blue-badge[Hub Coverage] Stock is well balanced across all 6 fulfillment hubs (`Mumbai-WH1`, `Delhi-WH2`, `Bengaluru-WH3`, `Hyderabad-WH4`, `Chennai-WH5`, `Kolkata-WH6`).
- :green-badge[Action] Trigger automated purchase orders for the **{low_stock}** Low Stock SKUs before they stock out.
        """)
