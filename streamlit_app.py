"""
IndiaKart E-Commerce Analytics Dashboard (Enterprise Redesign)
Entry point using modern st.navigation + corporate navy sidebar + 5 PRD-compliant pages.
"""
import os
import streamlit as st

from utils.dashboard_ui import load_all_data, init_filter_state

# ─── Page Config ───
MARK_PATH = "assets/indiakart_mark.png"
LOGO_PATH = "assets/indiakart_logo.png"
TROLLEY_PATH = "assets/sidebar_trolley_illustration.png"

st.set_page_config(
    page_title="IndiaKart E-Commerce Analytics",
    page_icon=MARK_PATH if os.path.exists(MARK_PATH) else ":material/shopping_cart:",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ─── Brand Logo at Top of Sidebar ───
if os.path.exists(LOGO_PATH):
    st.logo(
        LOGO_PATH,
        icon_image=MARK_PATH if os.path.exists(MARK_PATH) else None,
        size="large",
    )

# ─── Initialize Shared Data & Global Filter State ───
data = load_all_data()
init_filter_state(data)

# ─── Define Exactly 5 Navigation Pages (Active Page Automatically Highlighted) ───
pages = [
    st.Page("app_pages/p1_revenue.py", title="Revenue Overview", icon=":material/monitoring:", default=True),
    st.Page("app_pages/p2_category.py", title="Category Performance", icon=":material/category:"),
    st.Page("app_pages/p3_customers.py", title="Customer Insights", icon=":material/groups:"),
    st.Page("app_pages/p4_operations.py", title="Operations", icon=":material/settings_suggest:"),
    st.Page("app_pages/p5_inventory.py", title="Inventory Alert", icon=":material/inventory_2:"),
]

current_page = st.navigation(pages, position="sidebar")

# ─── Left Vertical Sidebar Metadata + Bottom Shopping Trolley Illustration ───
with st.sidebar:
    st.caption("Period: 24-Jun-2023 to 23-Jun-2025")
    st.caption("Analyst: Ishita | 216,200+ records")

    if os.path.exists(TROLLEY_PATH):
        st.space("small")
        st.image(TROLLEY_PATH, width="stretch")

# ─── Render Selected Page ───
current_page.run()
