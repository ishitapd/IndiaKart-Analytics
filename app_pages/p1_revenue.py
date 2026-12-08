"""Page 1: Revenue Overview — GMV, Net Revenue, Orders, AOV, YoY & Geo trends."""
import streamlit as st
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go
from plotly.subplots import make_subplots

from utils.dashboard_ui import (
    INDIGO, TEAL, AMBER, SAFFRON, RED, GREEN, NAVY, COLORS,
    load_all_data, get_filtered_data, render_top_header, style_plotly,
)

raw = load_all_data()
render_top_header(
    raw,
    "Revenue Overview",
    "Topline marketplace performance, monthly seasonality, YoY trajectory, and top regional markets",
    icon=":material/monitoring:",
)
f = get_filtered_data(raw)
orders = f["orders"]

if orders.empty:
    st.warning("No orders match the selected filters. Click Reset filters above.")
    st.stop()

# ─── Compute KPIs & Period-over-Period Sparklines ───
gmv = orders["final_amount"].sum()
delivered = orders[orders["status"] == "Delivered"]
net_rev = delivered["final_amount"].sum()
total_orders = len(orders)
aov = net_rev / len(delivered) if len(delivered) > 0 else 0
cancel_rate = (orders["status"] == "Cancelled").mean() * 100

monthly = (
    orders.groupby("year_month")
    .agg(
        gmv=("final_amount", "sum"),
        orders=("order_id", "count"),
        delivered_rev=("final_amount", lambda s: s[orders.loc[s.index, "status"] == "Delivered"].sum()),
        delivered_cnt=("status", lambda s: (s == "Delivered").sum()),
        cancelled_cnt=("status", lambda s: (s == "Cancelled").sum()),
    )
    .reset_index()
    .sort_values("year_month")
)
monthly["gmv_cr"] = monthly["gmv"] / 1e7
monthly["aov"] = monthly.apply(lambda r: r["delivered_rev"] / r["delivered_cnt"] if r["delivered_cnt"] > 0 else 0, axis=1)
monthly["cancel_rate"] = (monthly["cancelled_cnt"] / monthly["orders"] * 100).round(2)

# Latest full/last period vs prior period comparison
if len(monthly) >= 2:
    mom_gmv = (monthly.iloc[-1]["gmv"] - monthly.iloc[-2]["gmv"]) / monthly.iloc[-2]["gmv"] * 100 if monthly.iloc[-2]["gmv"] else 0
    mom_orders = (monthly.iloc[-1]["orders"] - monthly.iloc[-2]["orders"]) / monthly.iloc[-2]["orders"] * 100 if monthly.iloc[-2]["orders"] else 0
    mom_aov = (monthly.iloc[-1]["aov"] - monthly.iloc[-2]["aov"]) / monthly.iloc[-2]["aov"] * 100 if monthly.iloc[-2]["aov"] else 0
else:
    mom_gmv = mom_orders = mom_aov = 0.0

# ─── Row 1: 5 Corporate KPI Cards with Sparklines & Deltas ───
c1, c2, c3, c4, c5 = st.columns(5)
with c1:
    st.metric(
        "Gross Merchandise Value",
        f"₹{gmv / 1e7:.2f} Cr",
        delta=f"{mom_gmv:+.1f}% latest month",
        delta_color="normal",
        border=True,
        chart_data=monthly["gmv_cr"].round(2).tolist(),
        chart_type="line",
        help="Sum of final_amount across all order statuses.",
    )
with c2:
    st.metric(
        "Net Revenue (Delivered)",
        f"₹{net_rev / 1e7:.2f} Cr",
        delta=f"{(net_rev / gmv * 100):.1f}% of GMV" if gmv > 0 else "0%",
        delta_color="off",
        border=True,
        chart_data=(monthly["delivered_rev"] / 1e7).round(2).tolist(),
        chart_type="area",
        help="Realised revenue from Delivered orders only.",
    )
with c3:
    st.metric(
        "Total Orders",
        f"{total_orders:,}",
        delta=f"{mom_orders:+.1f}% latest month",
        border=True,
        chart_data=monthly["orders"].tolist(),
        chart_type="bar",
    )
with c4:
    st.metric(
        "Average Order Value",
        f"₹{aov:,.0f}",
        delta=f"{mom_aov:+.1f}% latest month",
        border=True,
        chart_data=monthly["aov"].round(0).tolist(),
        chart_type="line",
        help="Net Revenue divided by Delivered order count.",
    )
with c5:
    st.metric(
        "Cancellation Rate",
        f"{cancel_rate:.2f}%",
        delta=f"{cancel_rate - 10:+.2f} pp vs 10% target",
        delta_color="inverse",
        border=True,
        chart_data=monthly["cancel_rate"].tolist(),
        chart_type="line",
        help="Target < 10%. Red delta indicates breach above threshold.",
    )

# ─── Row 2: Monthly GMV & Volume Trend (with Drill-down) + Top States/Cities ───
col_left, col_right = st.columns([3, 2])

with col_left:
    with st.container(border=True):
        h1, h2 = st.columns([3, 2], vertical_alignment="center")
        with h1:
            st.markdown("**GMV & Order Volume Trend**")
        with h2:
            granularity = st.segmented_control(
                "Granularity",
                ["Month", "Quarter", "Year"],
                default="Month",
                label_visibility="collapsed",
                key="p1_granularity",
            ) or "Month"

        if granularity == "Month":
            trend_df = monthly.copy()
            x_col = "year_month"
            trend_df["is_festive"] = trend_df["year_month"].str.endswith(("-10", "-11"))
            bar_colors = [SAFFRON if f_flag else INDIGO for f_flag in trend_df["is_festive"]]
        elif granularity == "Quarter":
            trend_df = (
                orders.groupby("year_quarter")
                .agg(gmv=("final_amount", "sum"), orders=("order_id", "count"))
                .reset_index()
                .sort_values("year_quarter")
            )
            trend_df["gmv_cr"] = trend_df["gmv"] / 1e7
            x_col = "year_quarter"
            bar_colors = [INDIGO] * len(trend_df)
        else:
            trend_df = (
                orders.groupby("year")
                .agg(gmv=("final_amount", "sum"), orders=("order_id", "count"))
                .reset_index()
                .sort_values("year")
            )
            trend_df["year"] = trend_df["year"].astype(str)
            trend_df["gmv_cr"] = trend_df["gmv"] / 1e7
            x_col = "year"
            bar_colors = [INDIGO] * len(trend_df)

        fig = make_subplots(specs=[[{"secondary_y": True}]])
        fig.add_trace(
            go.Bar(
                x=trend_df[x_col],
                y=trend_df["gmv_cr"].round(2),
                name="GMV (₹ Cr)",
                marker_color=bar_colors,
                hovertemplate="<b>%{x}</b><br>GMV: ₹%{y:.2f} Cr<extra></extra>",
            ),
            secondary_y=False,
        )
        fig.add_trace(
            go.Scatter(
                x=trend_df[x_col],
                y=trend_df["orders"],
                name="Orders",
                mode="lines+markers",
                line=dict(color=TEAL, width=2.5),
                marker=dict(size=6, color=TEAL),
                hovertemplate="<b>%{x}</b><br>Orders: %{y:,}<extra></extra>",
            ),
            secondary_y=True,
        )
        style_plotly(fig, height=240, show_legend=True)
        fig.update_layout(
            legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1),
            xaxis_tickangle=-40 if granularity == "Month" else 0,
        )
        fig.update_yaxes(title_text="GMV (₹ Cr)", secondary_y=False)
        fig.update_yaxes(title_text="Orders", secondary_y=True, showgrid=False)
        st.plotly_chart(fig)
        if granularity == "Month":
            st.caption("Saffron bars highlight Oct–Nov Diwali festive season months.")

with col_right:
    with st.container(border=True):
        g1, g2 = st.columns([3, 2], vertical_alignment="center")
        with g1:
            st.markdown("**Top 10 Markets by GMV**")
        with g2:
            geo_level = st.segmented_control(
                "Geo level",
                ["States", "Cities"],
                default="States",
                label_visibility="collapsed",
                key="p1_geo_level",
            ) or "States"

        geo_col = "state" if geo_level == "States" else "city"
        geo_df = (
            orders.groupby(geo_col)
            .agg(gmv=("final_amount", "sum"), orders=("order_id", "count"))
            .nlargest(10, "gmv")
            .reset_index()
        )
        geo_df["gmv_cr"] = (geo_df["gmv"] / 1e7).round(2)
        geo_df["share"] = (geo_df["gmv"] / gmv * 100).round(1) if gmv > 0 else 0

        fig_geo = px.bar(
            geo_df,
            y=geo_col,
            x="gmv_cr",
            orientation="h",
            text=geo_df.apply(lambda r: f"₹{r['gmv_cr']:.1f} Cr ({r['share']:.1f}%)", axis=1),
            color_discrete_sequence=[TEAL if geo_level == "States" else INDIGO],
            custom_data=["orders", "share"],
        )
        fig_geo.update_traces(
            textposition="outside",
            hovertemplate="<b>%{y}</b><br>GMV: ₹%{x:.2f} Cr<br>Orders: %{customdata[0]:,}<br>Share: %{customdata[1]:.1f}%<extra></extra>",
        )
        style_plotly(fig_geo, height=240, show_legend=False)
        fig_geo.update_layout(yaxis=dict(autorange="reversed", title=""), xaxis=dict(title="GMV (₹ Cr)", range=[0, geo_df["gmv_cr"].max() * 1.35]))
        st.plotly_chart(fig_geo)

# ─── Row 3: YoY Comparison + Key Business Insights ───
bot_left, bot_right = st.columns([3, 2])

with bot_left:
    with st.container(border=True):
        st.markdown("**Year-over-Year Monthly Revenue Comparison**")
        yoy = (
            orders.groupby(["year", "month_num", "month_label"])["final_amount"]
            .sum()
            .reset_index()
            .sort_values(["month_num", "year"])
        )
        yoy["gmv_cr"] = (yoy["final_amount"] / 1e7).round(2)
        yoy["Year"] = yoy["year"].astype(str)

        fig_yoy = px.bar(
            yoy,
            x="month_label",
            y="gmv_cr",
            color="Year",
            barmode="group",
            labels={"month_label": "", "gmv_cr": "GMV (₹ Cr)"},
            color_discrete_sequence=[INDIGO, SAFFRON, TEAL],
            category_orders={"month_label": ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]},
        )
        style_plotly(fig_yoy, height=215, show_legend=True)
        fig_yoy.update_layout(legend=dict(orientation="h", yanchor="bottom", y=1.02, xanchor="right", x=1))
        st.plotly_chart(fig_yoy)

with bot_right:
    with st.container(border=True):
        st.markdown("**Key Business Insights**")
        top_state_row = orders.groupby("state")["final_amount"].sum().nlargest(2)
        top2_share = (top_state_row.sum() / gmv * 100) if gmv > 0 else 0
        top_states_txt = " & ".join(top_state_row.index.tolist())

        st.markdown(f"""
- :blue-badge[Revenue Mix] **₹{net_rev / 1e7:.2f} Cr** realised out of **₹{gmv / 1e7:.2f} Cr** GMV (**{(net_rev/gmv*100) if gmv else 0:.1f}%** conversion); the rest is lost to cancellations, returns, and open orders.
- :orange-badge[Seasonality] Monthly GMV holds steady around ₹12–14 Cr with **only ~5% Diwali uplift (Oct–Nov)** and mild Feb dips — demand is non-seasonal.
- :red-badge[Alert] Cancellation rate stands at **{cancel_rate:.2f}%** vs the **< 10% target**, making cancellation recovery the fastest lever to grow Net Revenue.
- :green-badge[Top Markets] **{top_states_txt}** together generate **{top2_share:.1f}%** of filtered GMV.
        """)
