"""Page 2: Category Performance — Revenue Share, Return Rate by Category & Top Products."""
import streamlit as st
import pandas as pd
import plotly.express as px

from utils.dashboard_ui import (
    INDIGO, TEAL, AMBER, SAFFRON, RED, GREEN, NAVY, COLORS,
    load_all_data, get_filtered_data, render_top_header, style_plotly,
)

raw = load_all_data()
render_top_header(
    raw,
    "Category Performance",
    "Category revenue concentration, return rate by category, and top-performing SKUs (~80% order coverage)",
    icon=":material/category:",
)
f = get_filtered_data(raw)
orders = f["orders"]
items = f["order_items"]
returns = f["returns"]
products = f["products"]

if items.empty:
    st.warning("No order item rows match the active filters. Click Reset filters above.")
    st.stop()

# Merge subcategory & brand from products
items_enriched = items.merge(
    products[["product_id", "subcategory", "brand", "rating"]], on="product_id", how="left"
)
ret_oids = set(returns["order_id"].unique())

cat_stats = (
    items_enriched.groupby("category")
    .agg(
        revenue=("total_price", "sum"),
        orders=("order_id", "nunique"),
        qty_sold=("quantity", "sum"),
        avg_unit_price=("unit_price", "mean"),
    )
    .reset_index()
    .sort_values("revenue", ascending=False)
)
cat_total_rev = cat_stats["revenue"].sum()
cat_stats["share_pct"] = (cat_stats["revenue"] / cat_total_rev * 100).round(2) if cat_total_rev > 0 else 0
cat_stats["rev_cr"] = (cat_stats["revenue"] / 1e7).round(2)

# Return rate by category (unique orders in category that appear in returns)
cat_order_links = items_enriched[["category", "order_id"]].drop_duplicates()
cat_order_links["is_returned"] = cat_order_links["order_id"].isin(ret_oids)
cat_ret = (
    cat_order_links.groupby("category")
    .agg(ret_orders=("is_returned", "sum"), total_cat_orders=("order_id", "count"))
    .reset_index()
)
cat_ret["return_rate_pct"] = (cat_ret["ret_orders"] / cat_ret["total_cat_orders"] * 100).round(2)
cat_stats = cat_stats.merge(cat_ret[["category", "ret_orders", "return_rate_pct"]], on="category", how="left")

top_cat = cat_stats.iloc[0]["category"]
top_share = cat_stats.iloc[0]["share_pct"]
overall_item_ret = cat_order_links["is_returned"].mean() * 100 if len(cat_order_links) > 0 else 0
linked_orders = items_enriched["order_id"].nunique()

# ─── Row 1: 4 KPI Cards ───
c1, c2, c3, c4 = st.columns(4)
with c1:
    st.metric(
        "Leading Category",
        top_cat,
        delta=f"₹{cat_stats.iloc[0]['rev_cr']:.2f} Cr item revenue",
        delta_color="off",
        border=True,
    )
with c2:
    st.metric(
        "Top Category Share",
        f"{top_share:.1f}%",
        delta="Near 60% concentration risk" if top_share > 50 else "Diversified mix",
        delta_color="inverse" if top_share > 55 else "off",
        border=True,
        help="Concentration risk triggers if any single category exceeds 60%.",
    )
with c3:
    st.metric(
        "Item-Linked Return Rate",
        f"{overall_item_ret:.1f}%",
        delta="Even spread across categories",
        delta_color="off",
        border=True,
    )
with c4:
    coverage = (linked_orders / len(orders) * 100) if len(orders) > 0 else 0
    st.metric(
        "Item-Linked Orders",
        f"{linked_orders:,}",
        delta=f"{coverage:.1f}% of filtered orders",
        delta_color="off",
        border=True,
        help="Issue (b): ~10,071 orders have no line-item rows in order_items DA.csv.",
    )

# ─── Row 2: Revenue by Category + Share Donut + Return Rate by Category (PRD!) ───
col1, col2, col3 = st.columns([4, 3, 4])

with col1:
    with st.container(border=True):
        c_head, c_tog = st.columns([3, 2], vertical_alignment="center")
        with c_head:
            st.markdown("**Revenue by Category**")
        with c_tog:
            drill = st.segmented_control(
                "Level",
                ["Category", "Subcategory"],
                default="Category",
                label_visibility="collapsed",
                key="p2_drill",
            ) or "Category"

        if drill == "Category":
            fig_cat = px.bar(
                cat_stats,
                y="category",
                x="rev_cr",
                orientation="h",
                text=cat_stats.apply(lambda r: f"₹{r['rev_cr']:.1f} Cr ({r['share_pct']:.1f}%)", axis=1),
                color_discrete_sequence=[INDIGO],
                custom_data=["orders", "qty_sold"],
            )
            fig_cat.update_traces(
                textposition="outside",
                hovertemplate="<b>%{y}</b><br>Revenue: ₹%{x:.2f} Cr<br>Orders: %{customdata[0]:,}<br>Units: %{customdata[1]:,}<extra></extra>",
            )
            style_plotly(fig_cat, height=240, show_legend=False)
            fig_cat.update_layout(yaxis=dict(autorange="reversed", title=""), xaxis=dict(title="Revenue (₹ Cr)", range=[0, cat_stats["rev_cr"].max() * 1.38]))
        else:
            sub_df = (
                items_enriched.groupby(["subcategory", "category"])["total_price"]
                .sum()
                .nlargest(12)
                .reset_index()
            )
            sub_df["rev_cr"] = (sub_df["total_price"] / 1e7).round(2)
            fig_cat = px.bar(
                sub_df,
                y="subcategory",
                x="rev_cr",
                color="category",
                orientation="h",
                color_discrete_sequence=COLORS,
                text=sub_df["rev_cr"].apply(lambda x: f"₹{x:.1f} Cr"),
            )
            fig_cat.update_traces(textposition="outside")
            style_plotly(fig_cat, height=240, show_legend=True)
            fig_cat.update_layout(
                yaxis=dict(autorange="reversed", title=""),
                xaxis=dict(title="Revenue (₹ Cr)", range=[0, sub_df["rev_cr"].max() * 1.25]),
                legend=dict(orientation="h", yanchor="bottom", y=1.02, x=0),
            )
        st.plotly_chart(fig_cat)

with col2:
    with st.container(border=True):
        st.markdown("**Category Revenue Share**")
        top6 = cat_stats.head(5).copy()
        other_rev = cat_stats.iloc[5:]["revenue"].sum()
        if other_rev > 0:
            top6 = pd.concat(
                [top6, pd.DataFrame([{"category": "Other (5 Cats)", "revenue": other_rev}])],
                ignore_index=True,
            )
        fig_donut = px.pie(
            top6,
            values="revenue",
            names="category",
            hole=0.52,
            color_discrete_sequence=COLORS,
        )
        fig_donut.update_traces(textposition="inside", textinfo="percent+label", showlegend=False)
        style_plotly(fig_donut, height=240, show_legend=False)
        st.plotly_chart(fig_donut)

with col3:
    with st.container(border=True):
        st.markdown("**Return Rate by Category (%)**")
        cat_ret_sorted = cat_stats.sort_values("return_rate_pct", ascending=False)
        fig_ret = px.bar(
            cat_ret_sorted,
            y="category",
            x="return_rate_pct",
            orientation="h",
            text=cat_ret_sorted["return_rate_pct"].apply(lambda x: f"{x:.1f}%"),
            color_discrete_sequence=[AMBER],
            custom_data=["ret_orders", "orders"],
        )
        fig_ret.update_traces(
            textposition="outside",
            hovertemplate="<b>%{y}</b><br>Return Rate: %{x:.2f}%<br>Returned Orders: %{customdata[0]:,} / %{customdata[1]:,}<extra></extra>",
        )
        style_plotly(fig_ret, height=240, show_legend=False)
        fig_ret.update_layout(
            yaxis=dict(autorange="reversed", title=""),
            xaxis=dict(title="Return Records / Category Orders (%)", range=[0, cat_ret_sorted["return_rate_pct"].max() * 1.25]),
        )
        st.plotly_chart(fig_ret)

# ─── Row 3: Top 10 Products Table + Key Business Insights ───
bot_left, bot_right = st.columns([3, 2])

with bot_left:
    with st.container(border=True):
        st.markdown("**Top 10 Products by Revenue**")
        top_prods = (
            items_enriched.groupby(["product_id", "product_name", "category", "brand"])
            .agg(
                revenue=("total_price", "sum"),
                qty_sold=("quantity", "sum"),
                orders=("order_id", "nunique"),
                rating=("rating", "mean"),
            )
            .nlargest(10, "revenue")
            .reset_index()
        )
        st.dataframe(
            top_prods[["product_name", "category", "brand", "orders", "qty_sold", "revenue", "rating"]],
            column_config={
                "product_name": st.column_config.TextColumn("Product"),
                "category": st.column_config.TextColumn("Category"),
                "brand": st.column_config.TextColumn("Brand"),
                "orders": st.column_config.NumberColumn("Orders", format="%d"),
                "qty_sold": st.column_config.NumberColumn("Units", format="%d"),
                "revenue": st.column_config.NumberColumn("Revenue (₹)", format="₹%,.0f"),
                "rating": st.column_config.NumberColumn("Rating", format="%.1f ★"),
            },
            hide_index=True,
            height=220,
        )

with bot_right:
    with st.container(border=True):
        st.markdown("**Key Business Insights**")
        bottom4_share = cat_stats.tail(4)["share_pct"].sum() if len(cat_stats) >= 4 else 0
        st.markdown(f"""
- :orange-badge[Concentration Risk] **{top_cat}** drives **{top_share:.1f}%** of category revenue — just shy of the **60% risk ceiling**. Supply or demand shocks here directly threaten topline performance.
- :red-badge[Long Tail] The bottom 4 categories contribute only **{bottom4_share:.1f}%** combined; bundle promotions or catalog rationalisation could improve margin efficiency.
- :blue-badge[Uniform Returns] Return rates cluster tightly (~19–22% on item-linked orders) across all categories — returns are driven by platform logistics rather than one defective category.
- :gray-badge[Data Note] Category metrics reflect the **~80% of orders** present in `order_items`.
        """)
