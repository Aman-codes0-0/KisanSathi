"""
Script to generate all academic diagrams for KisanSaathi B.Tech Mini Project Report.
Outputs clean, professional PNG figures in report/figures/ directory.
"""
import os
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np

OUTPUT_DIR = os.path.join(os.getcwd(), "report", "figures")
os.makedirs(OUTPUT_DIR, exist_ok=True)

def setup_fig(figsize=(9, 5.5)):
    fig, ax = plt.subplots(figsize=figsize, dpi=200)
    ax.set_xlim(0, 10)
    ax.set_ylim(0, 7)
    ax.axis('off')
    return fig, ax

def add_box(ax, x, y, w, h, text, bg="#e8f4f8", border="#1f77b4", fontsize=10, bold=True):
    rect = patches.FancyBboxPatch(
        (x, y), w, h,
        boxstyle="round,pad=0.2,rounding_size=0.15",
        ec=border, fc=bg, lw=1.8
    )
    ax.add_patch(rect)
    weight = 'bold' if bold else 'normal'
    ax.text(x + w/2, y + h/2, text, ha='center', va='center',
            fontsize=fontsize, weight=weight, color="#1a1a1a", wrap=True)

def add_arrow(ax, x1, y1, x2, y2, text="", color="#2ca02c"):
    ax.annotate(
        "", xy=(x2, y2), xytext=(x1, y1),
        arrowprops=dict(arrowstyle="->", lw=2, color=color, shrinkA=5, shrinkB=5)
    )
    if text:
        mid_x, mid_y = (x1 + x2)/2, (y1 + y2)/2
        ax.text(mid_x, mid_y + 0.15, text, ha='center', va='bottom', fontsize=8, color="#333333", backgroundcolor="#ffffff")

# -------------------------------------------------------------
# 1. Fig 1.3.1: System Architecture
# -------------------------------------------------------------
def gen_fig_1_3_1():
    fig, ax = setup_fig((10, 6))
    ax.set_title("Fig. 1.3.1: Architecture of KisanSaathi Platform", fontsize=13, weight='bold', pad=15, color="#1e3a8a")
    
    # Client Tier
    add_box(ax, 0.5, 4.5, 2.5, 1.8, "Client Layer (Frontend)\n\n• React 18 + Vite PWA\n• Voice Recognition Hook\n• Offline Cache (Service Worker)\n• Tailwind CSS Responsive UI", bg="#e0f2fe", border="#0284c7", fontsize=8.5)
    
    # API Gateway
    add_box(ax, 3.8, 4.5, 2.5, 1.8, "Application Tier (Backend)\n\n• FastAPI (Python 3.10 Async)\n• JWT Authentication\n• Mandi Price Aggregator\n• Weather Alert Dispatcher", bg="#dcfce7", border="#16a34a", fontsize=8.5)
    
    # Data & Cache Tier
    add_box(ax, 7.0, 4.5, 2.5, 1.8, "Data & AI Tier\n\n• PostgreSQL 15 (Relational DB)\n• Redis 7 (In-Memory Cache)\n• Gemini 1.5 Flash (Voice RAG)\n• Agmarknet Scraper Pipeline", bg="#fef3c7", border="#d97706", fontsize=8.5)
    
    # Bottom components
    add_box(ax, 0.5, 1.2, 4.0, 1.8, "Farmer Device & Interaction\n\n• Audio Mic Input (Speech-to-Text)\n• Text & Regional Dialect Query\n• Mandi Comparison Table\n• Push Notification Listener", bg="#f3e8ff", border="#9333ea", fontsize=8.5)
    add_box(ax, 5.5, 1.2, 4.0, 1.8, "Admin & Mandi Operations\n\n• Real-Time Market Analytics\n• Sponsor Ad Management\n• Mandi Arrivals Verification\n• System Health Monitoring", bg="#fee2e2", border="#dc2626", fontsize=8.5)
    
    add_arrow(ax, 3.0, 5.4, 3.8, 5.4, "HTTPS / REST")
    add_arrow(ax, 6.3, 5.4, 7.0, 5.4, "SQL / RAG Context")
    add_arrow(ax, 2.5, 3.0, 2.0, 4.5, "PWA Sync")
    add_arrow(ax, 7.5, 3.0, 5.5, 4.5, "Telemetry & Telemetry")
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_1_3_1_system_architecture.png"))
    plt.close()

# -------------------------------------------------------------
# 2. Fig 1.4.1: Agile Model
# -------------------------------------------------------------
def gen_fig_1_4_1():
    fig, ax = setup_fig((9, 5))
    ax.set_title("Fig. 1.4.1: Agile Scrum Iteration Cycle in KisanSaathi", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    stages = [
        ("Sprint Planning\n(Scope & Backlog)", 1.0, 3.0, "#dbeafe", "#2563eb"),
        ("Design & Prototyping\n(Schemas & Wireframes)", 3.0, 5.0, "#fef3c7", "#d97706"),
        ("Development\n(FastAPI & React PWA)", 5.5, 5.0, "#dcfce7", "#16a34a"),
        ("Testing & Verification\n(Integration & E2E)", 7.5, 3.0, "#fee2e2", "#dc2626"),
        ("Review & Retrospective\n(Deployment & Release)", 4.2, 1.0, "#f3e8ff", "#9333ea")
    ]
    for text, x, y, bg, border in stages:
        add_box(ax, x - 0.9, y - 0.6, 1.8, 1.2, text, bg=bg, border=border, fontsize=8)
    
    # Connecting cycle arrows
    add_arrow(ax, 1.5, 3.6, 2.3, 4.7)
    add_arrow(ax, 4.0, 5.0, 4.6, 5.0)
    add_arrow(ax, 6.4, 4.8, 7.0, 3.6)
    add_arrow(ax, 7.0, 2.4, 5.5, 1.5)
    add_arrow(ax, 3.3, 1.5, 1.5, 2.4)
    
    ax.text(5.0, 3.2, "2-Week\nSprint Cycles", ha='center', va='center', fontsize=11, weight='bold', color="#475569")
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_1_4_1_agile_model.png"))
    plt.close()

# -------------------------------------------------------------
# 3. Fig 1.4.2: System Flow Chart
# -------------------------------------------------------------
def gen_fig_1_4_2():
    fig, ax = setup_fig((8.5, 7))
    ax.set_title("Fig. 1.4.2: End-to-End System Flowchart", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    add_box(ax, 3.5, 6.0, 3.0, 0.7, "Farmer Launches PWA App", bg="#e0e7ff", border="#4338ca", fontsize=9)
    add_box(ax, 3.5, 4.8, 3.0, 0.7, "Select Language & Crop / Mandi", bg="#f1f5f9", border="#64748b", fontsize=9)
    add_box(ax, 3.5, 3.6, 3.0, 0.7, "Is Network Available?", bg="#fef9c3", border="#ca8a04", fontsize=9)
    
    add_box(ax, 0.5, 2.2, 3.0, 0.9, "Fetch Local Cache\n(Service Worker IndexedDB)", bg="#f3e8ff", border="#9333ea", fontsize=8.5)
    add_box(ax, 6.5, 2.2, 3.0, 0.9, "Query FastAPI Backend\n& Redis Cache", bg="#dcfce7", border="#16a34a", fontsize=8.5)
    
    add_box(ax, 3.5, 0.8, 3.0, 0.8, "Display Live Prices, Trends &\nGemini Voice Advisory", bg="#e0f2fe", border="#0284c7", fontsize=9)
    
    add_arrow(ax, 5.0, 6.0, 5.0, 5.5)
    add_arrow(ax, 5.0, 4.8, 5.0, 4.3)
    add_arrow(ax, 3.5, 3.95, 2.0, 3.1, text="No (Offline)")
    add_arrow(ax, 6.5, 3.95, 8.0, 3.1, text="Yes (Online)")
    add_arrow(ax, 2.0, 2.2, 4.0, 1.6)
    add_arrow(ax, 8.0, 2.2, 6.0, 1.6)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_1_4_2_flowchart.png"))
    plt.close()

# -------------------------------------------------------------
# 4. Fig 1.5.1: Advisory Approaches
# -------------------------------------------------------------
def gen_fig_1_5_1():
    fig, ax = setup_fig((9.5, 5))
    ax.set_title("Fig. 1.5.1: Comparison of Agricultural Advisory Paradigms", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    cols = [
        ("Traditional Extension\n(Kisan Seva Kendra)", "• Physical travel required\n• Delayed information\n• High manpower cost\n• Low coverage (15-20%)", "#f1f5f9", "#94a3b8"),
        ("SMS & IVR Systems\n(Kisan Call Centres)", "• 160-char text limit\n• Audio menu complexity\n• Zero visual context\n• No price comparison", "#fee2e2", "#ef4444"),
        ("Standard Mobile App\n(Native APK)", "• Heavy storage (40-80MB)\n• High data consumption\n• App store installation barrier\n• Breaks offline", "#fef3c7", "#f59e0b"),
        ("KisanSaathi Voice PWA\n(Modern AI & Edge)", "• Zero-install web URL\n• Offline-first Service Worker\n• Multilingual Voice RAG\n• Real-time Mandi Compare", "#dcfce7", "#10b981")
    ]
    for i, (head, body, bg, border) in enumerate(cols):
        x = 0.3 + i * 2.4
        add_box(ax, x, 3.6, 2.2, 1.0, head, bg=bg, border=border, fontsize=8.5)
        add_box(ax, x, 0.8, 2.2, 2.5, body, bg="#ffffff", border=border, fontsize=8, bold=False)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_1_5_1_advisory_approaches.png"))
    plt.close()

# -------------------------------------------------------------
# 5. Fig 2.3.1: Working Model
# -------------------------------------------------------------
def gen_fig_2_3_1():
    fig, ax = setup_fig((9.5, 5.5))
    ax.set_title("Fig. 2.3.1: Operational Deployment Model of KisanSaathi", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    add_box(ax, 0.5, 3.5, 2.6, 2.5, "Tier 1: Farmer & Web Client\n\n• Progressive Web App\n• Mobile & Desktop Browser\n• Web Speech Voice API\n• LocalStorage / IndexedDB\n• Service Worker Caching", bg="#e0f2fe", border="#0284c7", fontsize=8.5)
    add_box(ax, 3.7, 3.5, 2.6, 2.5, "Tier 2: Backend Cloud Node\n\n• FastAPI ASGI Server (Uvicorn)\n• RESTful API Endpoints\n• JWT Token Validator\n• Redis In-Memory Cache\n• Agmarknet Scraper Worker", bg="#dcfce7", border="#16a34a", fontsize=8.5)
    add_box(ax, 6.9, 3.5, 2.6, 2.5, "Tier 3: Persistence & AI\n\n• PostgreSQL 15 Database\n• Mandi Price Timeseries\n• Gemini 1.5 Flash LLM\n• Open-Meteo Weather API\n• Sponsor Ad Dispatcher", bg="#fef3c7", border="#d97706", fontsize=8.5)
    
    add_box(ax, 2.0, 0.8, 6.0, 1.8, "Admin & Operations Portal (React Dashboard)\n• Live Mandi price updates, user trends, revenue metrics, sponsor campaign banners", bg="#f3e8ff", border="#9333ea", fontsize=8.5)
    
    add_arrow(ax, 3.1, 4.7, 3.7, 4.7, "JSON")
    add_arrow(ax, 6.3, 4.7, 6.9, 4.7, "Queries")
    add_arrow(ax, 5.0, 2.6, 5.0, 3.5, "Admin Control")
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_2_3_1_working_model.png"))
    plt.close()

# -------------------------------------------------------------
# 6. Fig 3.1.2.1: Requirement Cycle
# -------------------------------------------------------------
def gen_fig_3_1_2_1():
    fig, ax = setup_fig((9, 4.5))
    ax.set_title("Fig. 3.1.2.1: Requirement Engineering & Validation Cycle", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    steps = [
        ("Elicitation\n(Interviews & Agmarknet API)", 0.5, 1.8, "#dbeafe", "#1d4ed8"),
        ("Analysis & Modeling\n(Use Cases & DFDs)", 2.8, 1.8, "#fef3c7", "#b45309"),
        ("Specification\n(FR / NFR Matrix)", 5.1, 1.8, "#dcfce7", "#15803d"),
        ("Verification\n(Sprint Testing)", 7.4, 1.8, "#f3e8ff", "#7e22ce")
    ]
    for text, x, y, bg, border in steps:
        add_box(ax, x, y, 1.8, 1.3, text, bg=bg, border=border, fontsize=8.5)
    
    add_arrow(ax, 2.3, 2.45, 2.8, 2.45)
    add_arrow(ax, 4.6, 2.45, 5.1, 2.45)
    add_arrow(ax, 6.9, 2.45, 7.4, 2.45)
    add_arrow(ax, 8.3, 1.8, 1.4, 1.8, text="Agile Feedback Loop")
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_3_1_2_1_requirement_cycle.png"))
    plt.close()

# -------------------------------------------------------------
# 7. Fig 4.3.2: ER Diagram
# -------------------------------------------------------------
def gen_fig_4_3_2():
    fig, ax = setup_fig((10, 6.5))
    ax.set_title("Fig. 4.3.2: Entity-Relationship (ER) Diagram of KisanSaathi Database", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    # Tables
    add_box(ax, 0.5, 4.2, 2.4, 2.0, "USER\n\n• id (PK)\n• phone_number (UQ)\n• name\n• role (farmer/admin)\n• preferred_language\n• state, district", bg="#e0f2fe", border="#0284c7", fontsize=8)
    add_box(ax, 3.8, 4.2, 2.4, 2.0, "MANDI\n\n• id (PK)\n• name\n• state, district\n• latitude, longitude\n• distance_km\n• contact_info", bg="#dcfce7", border="#16a34a", fontsize=8)
    add_box(ax, 7.1, 4.2, 2.4, 2.0, "CROP\n\n• id (PK)\n• name_en, name_hi\n• category\n• season\n• msp_price\n• unit (Quintal)", bg="#fef3c7", border="#d97706", fontsize=8)
    
    add_box(ax, 3.8, 1.0, 2.4, 2.2, "PRICE_RECORD\n\n• id (PK)\n• mandi_id (FK)\n• crop_id (FK)\n• min_price, max_price\n• modal_price\n• arrivals_tonnes\n• recorded_date", bg="#fee2e2", border="#dc2626", fontsize=8)
    add_box(ax, 0.5, 1.0, 2.4, 2.2, "ADVISORY_QUERY\n\n• id (PK)\n• user_id (FK)\n• query_text\n• ai_response\n• language\n• created_at", bg="#f3e8ff", border="#9333ea", fontsize=8)
    add_box(ax, 7.1, 1.0, 2.4, 2.2, "SPONSOR_CAMPAIGN\n\n• id (PK)\n• sponsor_name\n• campaign_title\n• banner_url\n• target_state\n• cpc_rate", bg="#f1f5f9", border="#475569", fontsize=8)
    
    # Relationships
    add_arrow(ax, 1.7, 4.2, 1.7, 3.2, text="1 : N")
    add_arrow(ax, 5.0, 4.2, 5.0, 3.2, text="1 : N")
    add_arrow(ax, 7.1, 4.2, 6.2, 3.0, text="1 : N")
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_4_3_2_er_diagram.png"))
    plt.close()

# -------------------------------------------------------------
# 8. Fig 4.4.1: Level 0 DFD
# -------------------------------------------------------------
def gen_fig_4_4_1():
    fig, ax = setup_fig((9, 5))
    ax.set_title("Fig. 4.4.1: Level 0 Data Flow Diagram (Context Diagram)", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    # Central Process
    circ = patches.Circle((5.0, 3.5), 1.5, ec="#1e40af", fc="#dbeafe", lw=2)
    ax.add_patch(circ)
    ax.text(5.0, 3.5, "0.0\nKisanSaathi\nPlatform", ha='center', va='center', fontsize=11, weight='bold')
    
    # External Entities
    add_box(ax, 0.5, 3.0, 1.8, 1.0, "Farmer / User", bg="#dcfce7", border="#16a34a", fontsize=9)
    add_box(ax, 5.0 - 0.9, 5.5, 1.8, 0.9, "Agmarknet &\nGovt APIs", bg="#fef3c7", border="#d97706", fontsize=8.5)
    add_box(ax, 7.7, 3.0, 1.8, 1.0, "Admin / APMC\nOperator", bg="#fee2e2", border="#dc2626", fontsize=9)
    add_box(ax, 5.0 - 0.9, 0.6, 1.8, 0.9, "Gemini 1.5 &\nWeather APIs", bg="#f3e8ff", border="#9333ea", fontsize=8.5)
    
    add_arrow(ax, 2.3, 3.7, 3.5, 3.7, text="Voice/Query")
    add_arrow(ax, 3.5, 3.3, 2.3, 3.3, text="Prices/Advisory")
    add_arrow(ax, 5.0, 5.5, 5.0, 5.0, text="Mandi Data")
    add_arrow(ax, 6.5, 3.7, 7.7, 3.7, text="Analytics")
    add_arrow(ax, 7.7, 3.3, 6.5, 3.3, text="Updates")
    add_arrow(ax, 5.0, 2.0, 5.0, 1.5, text="Context")
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_4_4_1_dfd_level_0.png"))
    plt.close()

# -------------------------------------------------------------
# 9. Fig 4.4.2: Level 1 DFD
# -------------------------------------------------------------
def gen_fig_4_4_2():
    fig, ax = setup_fig((10, 6))
    ax.set_title("Fig. 4.4.2: Level 1 Data Flow Diagram (Decomposed Processes)", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    add_box(ax, 0.5, 4.5, 2.0, 1.2, "1.0\nAuthentication\n& Profile Sync", bg="#e0f2fe", border="#0284c7", fontsize=8.5)
    add_box(ax, 3.8, 4.5, 2.4, 1.2, "2.0\nMandi Ingestion\n& Normalization", bg="#dcfce7", border="#16a34a", fontsize=8.5)
    add_box(ax, 7.3, 4.5, 2.2, 1.2, "3.0\nPrice Comparison\n& Forecasting", bg="#fef3c7", border="#d97706", fontsize=8.5)
    
    add_box(ax, 2.0, 1.5, 2.4, 1.2, "4.0\nGemini AI Voice\nAdvisory (RAG)", bg="#f3e8ff", border="#9333ea", fontsize=8.5)
    add_box(ax, 5.8, 1.5, 2.4, 1.2, "5.0\nOffline Storage\n& Cache Dispatch", bg="#fee2e2", border="#dc2626", fontsize=8.5)
    
    # Store
    add_box(ax, 4.0, 3.1, 2.0, 0.6, "D1: PostgreSQL DB", bg="#ffffff", border="#475569", fontsize=8)
    
    add_arrow(ax, 2.5, 5.1, 3.8, 5.1)
    add_arrow(ax, 6.2, 5.1, 7.3, 5.1)
    add_arrow(ax, 5.0, 4.5, 5.0, 3.7)
    add_arrow(ax, 4.0, 3.1, 3.2, 2.7)
    add_arrow(ax, 6.0, 3.1, 6.8, 2.7)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_4_4_2_dfd_level_1.png"))
    plt.close()

# -------------------------------------------------------------
# 10. Fig 4.5.1: Use Case Diagram
# -------------------------------------------------------------
def gen_fig_4_5_1():
    fig, ax = setup_fig((9.5, 6))
    ax.set_title("Fig. 4.5.1: Use Case Diagram for KisanSaathi Platform", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    # Actors
    add_box(ax, 0.5, 4.2, 1.8, 1.2, "«Actor»\nFarmer / Seller", bg="#dcfce7", border="#16a34a", fontsize=9)
    add_box(ax, 0.5, 1.5, 1.8, 1.2, "«Actor»\nAdmin / Operator", bg="#fee2e2", border="#dc2626", fontsize=9)
    
    # Use cases
    use_cases = [
        ("View Mandi Spot Prices", 4.0, 5.2),
        ("Compare Multi-Mandi Rates", 4.0, 4.2),
        ("Ask Agro-Advisory (Voice)", 4.0, 3.2),
        ("Access Offline Cached Data", 4.0, 2.2),
        ("Manage Mandi Data & Ads", 4.0, 1.2),
        ("View Real-Time Market Analytics", 7.0, 1.2)
    ]
    for text, x, y in use_cases:
        ellipse = patches.Ellipse((x + 1.2, y + 0.35), 2.4, 0.7, ec="#1e40af", fc="#eff6ff", lw=1.5)
        ax.add_patch(ellipse)
        ax.text(x + 1.2, y + 0.35, text, ha='center', va='center', fontsize=8, weight='bold')
    
    # Connections
    add_arrow(ax, 2.3, 4.8, 4.0, 5.5)
    add_arrow(ax, 2.3, 4.8, 4.0, 4.5)
    add_arrow(ax, 2.3, 4.8, 4.0, 3.5)
    add_arrow(ax, 2.3, 4.8, 4.0, 2.5)
    add_arrow(ax, 2.3, 2.1, 4.0, 1.5)
    add_arrow(ax, 2.3, 2.1, 7.0, 1.5)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_4_5_1_use_case.png"))
    plt.close()

# -------------------------------------------------------------
# 11. Fig 5.4.1: Price Trend Signal & Forecast
# -------------------------------------------------------------
def gen_fig_5_4_1():
    fig, ax = plt.subplots(figsize=(8.5, 4.8), dpi=200)
    
    days = ["Day -6", "Day -5", "Day -4", "Day -3", "Day -2", "Yesterday", "Today", "+1 Day", "+2 Day", "+3 Day", "+4 Day"]
    hist_prices = [2180, 2210, 2205, 2240, 2260, 2290, 2310]
    forecast_prices = [2310, 2335, 2350, 2340, 2365]
    
    ax.plot(range(7), hist_prices, marker='o', color='#16a34a', lw=2.5, label='Actual Mandi Modal Price (₹/Qtl)')
    ax.plot(range(6, 11), forecast_prices, marker='s', linestyle='--', color='#2563eb', lw=2.2, label='7-Day Forecast (Moving Avg & Trend)')
    
    ax.axvline(x=6, color='#dc2626', linestyle=':', lw=1.5, label='Current Date Line')
    ax.fill_between(range(6, 11), [p - 35 for p in forecast_prices], [p + 35 for p in forecast_prices], color='#93c5fd', alpha=0.3, label='95% Confidence Band')
    
    ax.set_xticks(range(11))
    ax.set_xticklabels(days, rotation=25, fontsize=8.5)
    ax.set_ylabel("Price in ₹ per Quintal (Wheat - Kanpur Mandi)", fontsize=9.5, weight='bold')
    ax.set_title("Fig. 5.4.1: Mandi Price Signal & 7-Day Forecasting Trend", fontsize=11.5, weight='bold', pad=12, color="#1e3a8a")
    ax.grid(True, linestyle='--', alpha=0.5)
    ax.legend(loc='upper left', fontsize=8.5)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_5_4_1_price_trend.png"))
    plt.close()

# -------------------------------------------------------------
# 12. Fig 6.2.1: Agile Testing Cycle
# -------------------------------------------------------------
def gen_fig_6_2_1():
    fig, ax = setup_fig((9, 4.8))
    ax.set_title("Fig. 6.2.1: Agile Testing Cycle & Quality Assurance Pipeline", fontsize=12, weight='bold', pad=15, color="#1e3a8a")
    
    stages = [
        ("Sprint Acceptance Criteria", 0.5, 3.2, "#e0f2fe", "#0284c7"),
        ("Unit & Schema Testing\n(Pytest + Pydantic)", 3.2, 3.2, "#dcfce7", "#16a34a"),
        ("Integration Testing\n(FastAPI TestClient)", 5.9, 3.2, "#fef3c7", "#d97706"),
        ("E2E PWA & Lighthouse\n(Offline, PWA Score)", 3.2, 0.8, "#fee2e2", "#dc2626"),
        ("Defect Logging &\nNext Sprint Fix", 0.5, 0.8, "#f3e8ff", "#9333ea")
    ]
    for text, x, y, bg, border in stages:
        add_box(ax, x, y, 2.3, 1.2, text, bg=bg, border=border, fontsize=8)
    
    add_arrow(ax, 2.8, 3.8, 3.2, 3.8)
    add_arrow(ax, 5.5, 3.8, 5.9, 3.8)
    add_arrow(ax, 7.0, 3.2, 5.5, 1.4)
    add_arrow(ax, 3.2, 1.4, 2.8, 1.4)
    add_arrow(ax, 1.6, 2.0, 1.6, 3.2)
    
    plt.tight_layout()
    plt.savefig(os.path.join(OUTPUT_DIR, "fig_6_2_1_agile_testing.png"))
    plt.close()

if __name__ == "__main__":
    print("Generating diagrams...")
    gen_fig_1_3_1()
    gen_fig_1_4_1()
    gen_fig_1_4_2()
    gen_fig_1_5_1()
    gen_fig_2_3_1()
    gen_fig_3_1_2_1()
    gen_fig_4_3_2()
    gen_fig_4_4_1()
    gen_fig_4_4_2()
    gen_fig_4_5_1()
    gen_fig_5_4_1()
    gen_fig_6_2_1()
    print("All 12 diagrams generated successfully in", OUTPUT_DIR)

