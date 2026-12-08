"""Page 3: Customer Insights — Segments, CLV, Top 10 States Map, New Customers & Age."""
import streamlit as st
import pandas as pd
import plotly.express as px

from utils.dashboard_ui import (
    INDIGO, TEAL, AMBER, SAFFRON, RED, GREEN, NAVY, COLORS, STATE_COORDS,
    load_all_data, get_filtered_data, render_top_header, style_plotly,
)

raw = load_all_data()
render_top_header(
    raw,
    "Customer Insights",
    "Customer tier value, monthly acquisition, geographic state map, and age demographics",
    icon=":material/groups:",
)
f = get_filtered_data(raw)
customers = f["customers"]
orders = f["orders"]

if customers.empty:
    st.warning("No customers match the active filters. Click Reset filters above.")
    st.stop()

seg = (
    customers.groupby("segment")
    .agg(
        count=("customer_id", "count"),
        avg_clv=("total_spent", "mean"),
        total_rev=("total_spent", "sum"),
        avg_orders=("total_orders", "mean"),
    )
    .sort_values("avg_clv", ascending=False)
    .reset_index()
)

prem_val = seg.loc[seg["segment"] == "Premium", "avg_clv"].values
reg_val = seg.loc[seg["segment"] == "Regular", "avg_clv"].values
ratio = (prem_val[0] / reg_val[0]) if (len(prem_val) > 0 and len(reg_val) > 0 and reg_val[0] > 0) else 0

# ─── Row 1: 4 KPI Cards ───
c1, c2, c3, c4 = st.columns(4)
with c1:
    st.metric("Customers in Scope", f"{len(customers):,}", delta="10,000 total base", delta_color="off", border=True)
with c2:
    active_cnt = int((customers["total_orders"] > 0).sum())
    zero_cnt = len(customers) - active_cnt
    st.metric("Active Customers", f"{active_cnt:,}", delta=f"{zero_cnt:,} with 0 orders", delta_color="off", border=True)
with c3:
    st.metric(
        "Premium Avg CLV",
        f"₹{prem_val[0] / 1e5:.2f} L" if len(prem_val) > 0 else "N/A",
        delta=f"{ratio:.2f}x Regular (PRD expected 3x)" if ratio > 0 else None,
        delta_color="off",
        border=True,
    )
with c4:
    st.metric(
        "Avg Lifetime Orders",
        f"{customers['total_orders'].mean():.2f}",
        delta=f"Overall Avg CLV ₹{customers['total_spent'].mean() / 1e5:.2f} L",
        delta_color="off",
        border=True,
    )

# ─── Row 2: Segment Breakdown + Avg CLV + New Customers per Month (PRD!) ───
col1, col2, col3 = st.columns([3, 3, 4])

with col1:
    with st.container(border=True):
        st.markdown("**Customer Segment Breakdown**")
        fig_seg = px.pie(
            seg,
            values="count",
            names="segment",
            hole=0.5,
            color_discrete_sequence=COLORS,
        )
        fig_seg.update_traces(textposition="inside", textinfo="percent+label", showlegend=False)
        style_plotly(fig_seg, height=340, show_legend=False)
        st.plotly_chart(fig_seg)

with col2:
    with st.container(border=True):
        st.markdown("**Average CLV by Segment**")
        seg_plot = seg.sort_values("avg_clv", ascending=True)
        fig_clv = px.bar(
            seg_plot,
            x="avg_clv",
            y="segment",
            orientation="h",
            text=seg_plot["avg_clv"].apply(lambda x: f"₹{x / 1e5:.2f} L"),
            color_discrete_sequence=[INDIGO],
            custom_data=["avg_orders", "count"],
        )
        fig_clv.update_traces(
            textposition="outside",
            hovertemplate="<b>%{y}</b><br>Avg CLV: ₹%{x:,.0f}<br>Avg Orders: %{customdata[0]:.1f}<br>Customers: %{customdata[1]:,}<extra></extra>",
        )
        style_plotly(fig_clv, height=340, show_legend=False)
        fig_clv.update_layout(yaxis=dict(title=""), xaxis=dict(title="Avg Lifetime Spend (₹)", range=[0, seg_plot["avg_clv"].max() * 1.32]))
        st.plotly_chart(fig_clv)

with col3:
    with st.container(border=True):
        st.markdown("**New Customers Registered per Month**")
        reg_m = (
            customers.groupby("reg_month")["customer_id"]
            .count()
            .reset_index()
            .rename(columns={"customer_id": "new_customers"})
            .sort_values("reg_month")
        )
        # Filter focus or show full timeline cleanly
        fig_reg = px.area(
            reg_m,
            x="reg_month",
            y="new_customers",
            labels={"reg_month": "Registration Month", "new_customers": "New Signups"},
            color_discrete_sequence=[TEAL],
        )
        fig_reg.update_traces(line=dict(width=2.2))
        style_plotly(fig_reg, height=310, show_legend=False)
        st.plotly_chart(fig_reg)
        st.caption("Issue (d): Registrations span back to 2020; ~20% of orders precede registration_date.")

# ─── Row 3: Top 10 States Map (PRD!) + Age Distribution + Insights ───
bot1, bot2, bot3 = st.columns([4, 3, 3])

with bot1:
    with st.container(border=True):
        st.markdown("**Top 10 States Revenue Map (India)**")
        if orders.empty:
            st.info("No order records for map under current filters.")
        else:
            st_df = (
                orders.groupby("state")
                .agg(revenue=("final_amount", "sum"), orders=("order_id", "count"))
                .nlargest(10, "revenue")
                .reset_index()
            )
            st_df["rev_cr"] = (st_df["revenue"] / 1e7).round(2)
            st_df["lat"] = st_df["state"].map(lambda s: STATE_COORDS.get(s, (22.0, 79.0))[0])
            st_df["lon"] = st_df["state"].map(lambda s: STATE_COORDS.get(s, (22.0, 79.0))[1])

            fig_map = px.scatter_geo(
                st_df,
                lat="lat",
                lon="lon",
                size="rev_cr",
                color="rev_cr",
                hover_name="state",
                hover_data={"rev_cr": ":.2f", "orders": ":,", "lat": False, "lon": False},
                color_continuous_scale=["#818CF8", INDIGO, SAFFRON],
                size_max=34,
            )
            fig_map.update_geos(
                scope="asia",
                center=dict(lat=22.5, lon=80.0),
                projection_scale=4.2,
                showland=True,
                landcolor="#F1F5F9",
                showcountries=True,
                countrycolor="#CBD5E1",
                showsubunits=True,
                subunitcolor="#E2E8F0",
            )
            fig_map.update_layout(
                margin=dict(l=0, r=0, t=8, b=0),
                height=300,
                paper_bgcolor="#FFFFFF",
                coloraxis_colorbar=dict(title="₹ Cr", thickness=12),
            )
            st.plotly_chart(fig_map)

with bot2:
    with st.container(border=True):
        st.markdown("**Customer Age Distribution**")
        fig_age = px.histogram(
            customers,
            x="age",
            nbins=18,
            color_discrete_sequence=[SAFFRON],
            labels={"age": "Age (Years)", "count": "Customers"},
        )
        style_plotly(fig_age, height=300, show_legend=False)
        fig_age.update_layout(yaxis_title="Customers", bargap=0.08)
        st.plotly_chart(fig_age)

with bot3:
    with st.container(border=True):
        st.markdown("**Key Business Insights**")
        top_seg_share = (seg.iloc[0]["total_rev"] / seg["total_rev"].sum() * 100) if len(seg) > 0 else 0
        st.markdown(f"""
- :blue-badge[Tier Economics] **Premium** (15% of customers) holds the highest CLV (**₹{prem_val[0]/1e5 if len(prem_val) else 0:.2f} L**), yet sits at **{ratio:.2f}x Regular** — lower than the expected 3x because AOV is nearly flat across segments.
- :green-badge[Core Base] **Regular** (40% of customers) drives **~47%** of total lifetime spend — converting them into Premium via loyalty tiers is the largest upside.
- :orange-badge[Data Quirk] Customers tagged **New** average **4.3 orders** despite the dictionary rule of < 3 orders.
        """)
