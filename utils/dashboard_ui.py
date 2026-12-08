"""Shared cached data loader, cross-filtering engine, and corporate UI components."""
import os
import pandas as pd
import numpy as np
import streamlit as st

# Corporate Indigo Light + Saffron Palette
INDIGO = "#4F46E5"
INDIGO_SOFT = "#6366F1"
TEAL = "#14B8A6"
AMBER = "#F59E0B"
SAFFRON = "#FF9933"
RED = "#DC2626"
GREEN = "#16A34A"
NAVY = "#1B2A4A"
BG = "#F5F7FB"
WHITE = "#FFFFFF"
TEXT = "#1F2937"
MUTED = "#64748B"
COLORS = [INDIGO, TEAL, AMBER, SAFFRON, RED, GREEN, NAVY, INDIGO_SOFT, "#2DD4BF", "#FBBF24"]

STATE_COORDS = {
    "Andhra Pradesh": (15.9129, 79.7400),
    "Assam": (26.2006, 92.9376),
    "Chandigarh": (30.7333, 76.7794),
    "Chhattisgarh": (21.2787, 81.8661),
    "Delhi": (28.7041, 77.1025),
    "Gujarat": (22.2587, 71.1924),
    "Haryana": (29.0588, 76.0856),
    "Jammu & Kashmir": (33.7782, 76.5762),
    "Jharkhand": (23.6102, 85.2799),
    "Karnataka": (15.3173, 75.7139),
    "Madhya Pradesh": (22.9734, 78.6569),
    "Maharashtra": (19.7515, 75.7139),
    "Punjab": (31.1471, 75.3412),
    "Rajasthan": (27.0238, 74.2179),
    "Tamil Nadu": (11.1271, 78.6569),
    "Telangana": (18.1124, 79.0193),
    "Uttar Pradesh": (26.8467, 80.9462),
    "West Bengal": (22.9868, 87.8550),
}


@st.cache_data(ttl="1h")
def load_all_data():
    """Load and type-cast all 7 core analytics CSVs from project root or data/."""
    data_dir = "."
    if not os.path.exists("orders DA.csv"):
        if os.path.exists("data/orders DA.csv"):
            data_dir = "data"
        else:
            st.error("CSV data files not found in project root.")
            st.stop()

    orders = pd.read_csv(f"{data_dir}/orders DA.csv")
    orders["order_date"] = pd.to_datetime(orders["order_date"], format="%d-%m-%Y")
    orders["delivered_date"] = pd.to_datetime(orders["delivered_date"], format="%d-%m-%Y", errors="coerce")
    orders["year"] = orders["order_date"].dt.year
    orders["month_num"] = orders["order_date"].dt.month
    orders["month_label"] = orders["order_date"].dt.strftime("%b")
    orders["year_month"] = orders["order_date"].dt.to_period("M").astype(str)
    orders["year_quarter"] = orders["order_date"].dt.to_period("Q").astype(str)
    orders["delivery_days"] = (orders["delivered_date"] - orders["order_date"]).dt.days

    order_items = pd.read_csv(f"{data_dir}/order_items DA.csv")

    customers = pd.read_csv(f"{data_dir}/customers DA.csv")
    customers["registration_date"] = pd.to_datetime(customers["registration_date"], format="%d-%m-%Y")
    customers["reg_month"] = customers["registration_date"].dt.to_period("M").astype(str)

    payments = pd.read_csv(f"{data_dir}/payments DA.csv")
    returns = pd.read_csv(f"{data_dir}/returns DA.csv")
    returns["return_date"] = pd.to_datetime(returns["return_date"], format="%d-%m-%Y")

    inventory = pd.read_csv(f"{data_dir}/inventory DA.csv")
    products = pd.read_csv(f"{data_dir}/products DA.csv")

    # Pre-join customer segment onto orders once for fast multi-filter slicing
    orders = orders.merge(customers[["customer_id", "segment"]], on="customer_id", how="left")

    return {
        "orders": orders,
        "order_items": order_items,
        "customers": customers,
        "payments": payments,
        "returns": returns,
        "inventory": inventory,
        "products": products,
    }


def init_filter_state(data):
    """Initialize persistent cross-page filter storage in st.session_state."""
    all_years = sorted(data["orders"]["year"].unique().tolist())
    defaults = {
        "_saved_years": all_years,
        "_saved_states": [],
        "_saved_categories": [],
        "_saved_segments": [],
        "_saved_payments": [],
        "_saved_statuses": [],
    }
    for k, v in defaults.items():
        if k not in st.session_state:
            st.session_state[k] = list(v)


def _sync_widget_to_saved(widget_key, saved_key):
    st.session_state[saved_key] = list(st.session_state[widget_key])


def reset_all_filters(data):
    """Callback to restore all header slicers back to unfiltered state."""
    all_years = sorted(data["orders"]["year"].unique().tolist())
    st.session_state._saved_years = list(all_years)
    st.session_state._saved_states = []
    st.session_state._saved_categories = []
    st.session_state._saved_segments = []
    st.session_state._saved_payments = []
    st.session_state._saved_statuses = []
    st.session_state.f_years = list(all_years)
    st.session_state.f_states = []
    st.session_state.f_categories = []
    st.session_state.f_segments = []
    st.session_state.f_payments = []
    st.session_state.f_statuses = []


def get_filtered_data(data):
    """Apply all active header slicers consistently across orders, items, customers, payments, returns."""
    orders = data["orders"]
    order_items = data["order_items"]
    customers = data["customers"]
    payments = data["payments"]
    returns = data["returns"]
    inventory = data["inventory"]
    products = data["products"]

    years = st.session_state._saved_years
    states = st.session_state._saved_states
    cats = st.session_state._saved_categories
    segs = st.session_state._saved_segments
    pays = st.session_state._saved_payments
    statuses = st.session_state._saved_statuses

    mask = pd.Series(True, index=orders.index)
    if years:
        mask &= orders["year"].isin(years)
    if states:
        mask &= orders["state"].isin(states)
    if segs:
        mask &= orders["segment"].isin(segs)
    if pays:
        mask &= orders["payment_method"].isin(pays)
    if statuses:
        mask &= orders["status"].isin(statuses)

    category_active = bool(cats)
    if category_active:
        matching_oids = order_items.loc[order_items["category"].isin(cats), "order_id"].unique()
        mask &= orders["order_id"].isin(matching_oids)

    f_orders = orders[mask]
    f_oids = f_orders["order_id"]

    item_mask = order_items["order_id"].isin(f_oids)
    if category_active:
        item_mask &= order_items["category"].isin(cats)
    f_items = order_items[item_mask]

    f_payments = payments[payments["order_id"].isin(f_oids)]
    if pays:
        f_payments = f_payments[f_payments["payment_method"].isin(pays)]

    f_returns = returns[returns["order_id"].isin(f_oids)]

    cust_mask = pd.Series(True, index=customers.index)
    if states:
        cust_mask &= customers["state"].isin(states)
    if segs:
        cust_mask &= customers["segment"].isin(segs)
    f_customers = customers[cust_mask]

    f_products = products[products["category"].isin(cats)] if category_active else products
    f_inventory = inventory[inventory["product_id"].isin(f_products["product_id"])] if category_active else inventory

    return {
        "orders": f_orders,
        "order_items": f_items,
        "customers": f_customers,
        "payments": f_payments,
        "returns": f_returns,
        "inventory": f_inventory,
        "products": f_products,
        "category_active": category_active,
    }


def render_top_header(data, page_title, subtitle, icon=":material/analytics:"):
    """Render clean corporate top header bar with page title, functional slicers, and Reset Filters button."""
    all_years = sorted(data["orders"]["year"].unique().tolist())
    all_states = sorted(data["orders"]["state"].unique().tolist())
    all_cats = sorted(data["order_items"]["category"].unique().tolist())
    all_segs = sorted(data["customers"]["segment"].unique().tolist())
    all_pays = sorted(data["orders"]["payment_method"].unique().tolist())
    all_statuses = sorted(data["orders"]["status"].unique().tolist())

    # Restore persisted filter values into widget keys before rendering across page switches
    st.session_state.f_years = list(st.session_state._saved_years)
    st.session_state.f_states = list(st.session_state._saved_states)
    st.session_state.f_categories = list(st.session_state._saved_categories)
    st.session_state.f_segments = list(st.session_state._saved_segments)
    st.session_state.f_payments = list(st.session_state._saved_payments)
    st.session_state.f_statuses = list(st.session_state._saved_statuses)

    with st.container(border=True):
        h_left, h_right = st.columns([4, 1], vertical_alignment="center")
        with h_left:
            st.markdown(f"### {icon} {page_title}")
            st.caption(subtitle)
        with h_right:
            with st.container(horizontal_alignment="right"):
                st.button(
                    "Reset filters",
                    icon=":material/restart_alt:",
                    on_click=reset_all_filters,
                    args=(data,),
                    type="secondary",
                    key=f"reset_btn_{page_title}",
                )

        c1, c2, c3, c4, c5, c6 = st.columns(6)
        with c1:
            st.multiselect(
                "Year", all_years, key="f_years", placeholder="All years",
                on_change=_sync_widget_to_saved, args=("f_years", "_saved_years"),
            )
        with c2:
            st.multiselect(
                "State", all_states, key="f_states", placeholder="All 18 states",
                on_change=_sync_widget_to_saved, args=("f_states", "_saved_states"),
            )
        with c3:
            st.multiselect(
                "Category", all_cats, key="f_categories", placeholder="All 10 categories",
                on_change=_sync_widget_to_saved, args=("f_categories", "_saved_categories"),
            )
        with c4:
            st.multiselect(
                "Segment", all_segs, key="f_segments", placeholder="All segments",
                on_change=_sync_widget_to_saved, args=("f_segments", "_saved_segments"),
            )
        with c5:
            st.multiselect(
                "Payment", all_pays, key="f_payments", placeholder="All methods",
                on_change=_sync_widget_to_saved, args=("f_payments", "_saved_payments"),
            )
        with c6:
            st.multiselect(
                "Order status", all_statuses, key="f_statuses", placeholder="All statuses",
                on_change=_sync_widget_to_saved, args=("f_statuses", "_saved_statuses"),
            )

    if st.session_state._saved_categories:
        st.caption(
            ":material/info: Category filter restricts orders to the ~80% of orders that contain item rows in `order_items`."
        )


def style_plotly(fig, height=360, show_legend=True):
    """Apply consistent IndiaKart corporate styling to any Plotly figure."""
    fig.update_layout(
        plot_bgcolor=WHITE,
        paper_bgcolor=WHITE,
        font=dict(family="Segoe UI, sans-serif", color=TEXT, size=12),
        title_font=dict(size=15, color=NAVY, family="Segoe UI Semibold, sans-serif"),
        margin=dict(l=16, r=16, t=46, b=16),
        height=height,
        showlegend=show_legend,
        hoverlabel=dict(bgcolor=NAVY, font_color=WHITE, font_size=12),
    )
    fig.update_xaxes(showgrid=False, linecolor="#E2E8F0")
    fig.update_yaxes(gridcolor="#F1F5F9", zeroline=False)
    return fig
