import matplotlib.pyplot as plt
import matplotlib.patches as patches
import numpy as np
import os

# Set up high-res 16:9 figure
fig_w, fig_h = 19.2, 10.8
dpi = 150
fig, ax = plt.subplots(figsize=(fig_w, fig_h), dpi=dpi)
fig.patch.set_facecolor('#080B12')
ax.set_facecolor('#080B12')
ax.set_xlim(0, 1920)
ax.set_ylim(0, 1080)
ax.axis('off')

# Gradient/glow background accents
# Add some subtle background glow circles
glows = [
    (300, 900, '#00F2FE', 0.05),
    (1600, 900, '#9D4EDD', 0.06),
    (960, 200, '#00FFA3', 0.04),
    (1600, 200, '#FFB703', 0.04),
]
for gx, gy, col, alpha in glows:
    circle = patches.Circle((gx, gy), 280, color=col, alpha=alpha, transform=ax.transData)
    ax.add_patch(circle)

# Title Header
ax.text(960, 1020, "CipherTrace — Complete Platform Features & Capabilities", 
        ha='center', va='center', fontsize=26, fontweight='heavy', color='#F8FAFC', fontfamily='sans-serif')
ax.text(960, 975, "Enterprise Multi-Modal AI Forensic Intelligence, Cryptographic Chain-of-Custody & Juridical Synthesis Suite", 
        ha='center', va='center', fontsize=12, fontweight='medium', color='#94A3B8', fontfamily='sans-serif')

# Feature Cards Data (8 cards: 4 columns x 2 rows)
features = [
    {
        "num": "01",
        "title": "3D Crime Scene Canvas",
        "subtitle": "Spatial Trajectory Reconstruction",
        "tag": "Three.js / WebGL",
        "tag_col": "#00F2FE",
        "bg_border": "#00E5FF",
        "bullets": [
            "• Procedural 3D room generation",
            "• Laser raycast trajectory solver (<2.5°)",
            "• Shooter height & origin triangulation",
            "• Interactive 3D spatial evidence pins"
        ]
    },
    {
        "num": "02",
        "title": "Deepfake Media Forensics",
        "subtitle": "Synthetic Media Detection",
        "tag": "ViT + ResNet Ensemble",
        "tag_col": "#FF007A",
        "bg_border": "#FF007A",
        "bullets": [
            "• Vision Transformer & ResNet-50",
            "• Grad-CAM sub-pixel attention maps",
            "• Temporal frame fake probability ratio",
            "• DALL-E, Midjourney, GAN detection"
        ]
    },
    {
        "num": "03",
        "title": "Multi-Modal Biometrics",
        "subtitle": "5-Modality Forensic Mesh",
        "tag": "Gabor Wavelet + Delaunay",
        "tag_col": "#A855F7",
        "bg_border": "#A855F7",
        "bullets": [
            "• Daugman 2048-bit iris demodulation",
            "• Fingerprint Delaunay minutiae graph",
            "• DNA STR & Face/Voice cross-check",
            "• Hungarian matching in < 50ms"
        ]
    },
    {
        "num": "04",
        "title": "Smart Case Assignment",
        "subtitle": "Workload & Solvability ML",
        "tag": "GBR Model (R² = 0.94)",
        "tag_col": "#00FFA3",
        "bg_border": "#00FFA3",
        "bullets": [
            "• 5-factor multi-objective optimizer",
            "• Domain specialization (35% weight)",
            "• Caseload fatigue & proximity balance",
            "• Automated officer dispatch matrix"
        ]
    },
    {
        "num": "05",
        "title": "Digital Evidence Locker",
        "subtitle": "IPFS Vault & Bio-Degradation",
        "tag": "Arrhenius Kinetics",
        "tag_col": "#38BDF8",
        "bg_border": "#38BDF8",
        "bullets": [
            "• Content-addressed IPFS hash vault",
            "• Arrhenius DNA/blood half-life model",
            "• Temp & humidity decay tracking",
            "• Proactive cold-chain spoilage alerts"
        ]
    },
    {
        "num": "06",
        "title": "Blockchain Audit Trail",
        "subtitle": "Immutable Chain-of-Custody",
        "tag": "SHA-256 Merkle Ledger",
        "tag_col": "#F59E0B",
        "bg_border": "#F59E0B",
        "bullets": [
            "• SHA-256 state transition ledger",
            "• Section 65B Indian Evidence Act certs",
            "• Zero-tampering cryptographic proofs",
            "• Real-time custodial verification"
        ]
    },
    {
        "num": "07",
        "title": "Juridical AI Reports",
        "subtitle": "Court-Admissible Synthesis",
        "tag": "Google Gemini Multimodal",
        "tag_col": "#818CF8",
        "bg_border": "#818CF8",
        "bullets": [
            "• Google Gemini Multimodal LLM",
            "• Court-ready investigative dossier",
            "• Plain-language legal translation",
            "• Instant PDF report export"
        ]
    },
    {
        "num": "08",
        "title": "Analytics & Collaboration",
        "subtitle": "Multi-Agency Case Hub",
        "tag": "Cross-Jurisdiction pHash",
        "tag_col": "#EC4899",
        "bg_border": "#EC4899",
        "bullets": [
            "• Real-time precinct KPI dashboards",
            "• pHash/dHash serial crime linking",
            "• Shared multi-agency workspaces",
            "• Forensic resolution velocity metrics"
        ]
    }
]

# Layout parameters (4 columns x 2 rows)
cols = 4
rows = 2
card_w = 405
card_h = 390
gap_x = 45
gap_y = 40
start_x = 75
start_y = 505

for i, f in enumerate(features):
    c = i % cols
    r = i // cols
    
    x = start_x + c * (card_w + gap_x)
    y = start_y - r * (card_h + gap_y)
    
    # Card background box (dark slate with border glow)
    card_bg = patches.FancyBboxPatch(
        (x, y), card_w, card_h,
        boxstyle="round,pad=0,rounding_size=16",
        facecolor='#0F172A',
        edgecolor=f['bg_border'],
        linewidth=1.8,
        alpha=0.92,
        transform=ax.transData
    )
    ax.add_patch(card_bg)
    
    # Inner dark container for header
    header_box = patches.FancyBboxPatch(
        (x + 12, y + card_h - 68), card_w - 24, 56,
        boxstyle="round,pad=0,rounding_size=10",
        facecolor='#1E293B',
        edgecolor='#334155',
        linewidth=0.8,
        transform=ax.transData
    )
    ax.add_patch(header_box)
    
    # Number badge
    badge_circle = patches.Circle((x + 36, y + card_h - 40), 16, facecolor=f['tag_col'], alpha=0.25)
    ax.add_patch(badge_circle)
    ax.text(x + 36, y + card_h - 40, f['num'], ha='center', va='center', fontsize=11, fontweight='bold', color=f['tag_col'], fontfamily='sans-serif')
    
    # Card Title
    ax.text(x + 62, y + card_h - 32, f['title'], ha='left', va='center', fontsize=12.5, fontweight='bold', color='#F8FAFC', fontfamily='sans-serif')
    ax.text(x + 62, y + card_h - 50, f['subtitle'], ha='left', va='center', fontsize=9.5, fontweight='medium', color='#94A3B8', fontfamily='sans-serif')
    
    # Tech Tag pill
    tag_bg = patches.FancyBboxPatch(
        (x + 18, y + card_h - 104), card_w - 36, 26,
        boxstyle="round,pad=0,rounding_size=6",
        facecolor=f['tag_col'],
        alpha=0.12,
        transform=ax.transData
    )
    ax.add_patch(tag_bg)
    ax.text(x + 28, y + card_h - 91, f"⚡ {f['tag']}", ha='left', va='center', fontsize=9.5, fontweight='bold', color=f['tag_col'], fontfamily='sans-serif')
    
    # Bullets
    for bi, bullet in enumerate(f['bullets']):
        ax.text(x + 22, y + card_h - 145 - (bi * 48), bullet, ha='left', va='top', fontsize=10.2, fontweight='medium', color='#CBD5E1', fontfamily='sans-serif')

# Footer Bar
footer_bg = patches.FancyBboxPatch(
    (75, 22), 1770, 42,
    boxstyle="round,pad=0,rounding_size=8",
    facecolor='#0F172A',
    edgecolor='#334155',
    linewidth=1,
    transform=ax.transData
)
ax.add_patch(footer_bg)
ax.text(960, 43, "🔒 Cryptographically Verified • Section 65B Compliant • Sub-50ms Multi-Modal Inference • Integrated 3D Trajectory Engine", 
        ha='center', va='center', fontsize=11, fontweight='bold', color='#38BDF8', fontfamily='sans-serif')

plt.tight_layout()

# Save outputs
out_ws = r"c:\Users\manoj\Downloads\orbit-oasis (1)\ciphertrace_all_features.jpg"
out_art = r"C:\Users\manoj\.gemini\antigravity-ide\brain\621aa457-c422-4a6d-84b1-7a1373a3a7c5\ciphertrace_all_features.jpg"

plt.savefig(out_ws, dpi=dpi, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight', pad_inches=0.1)
plt.savefig(out_art, dpi=dpi, facecolor=fig.get_facecolor(), edgecolor='none', bbox_inches='tight', pad_inches=0.1)
plt.close()
print("Feature infographic successfully rendered and saved to both workspace and artifacts!")
