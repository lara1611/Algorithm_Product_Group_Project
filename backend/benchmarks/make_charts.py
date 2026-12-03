import sys
import numpy as np
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.ticker import FuncFormatter, MultipleLocator

runs_csv, out = sys.argv[1], sys.argv[2]
df = pd.read_csv(runs_csv)
# route_22 appears twice in the hand-picked file, so key routes by name + distance
df["route"] = df.route + "@" + df.straight_line_m.astype(str)

INK, INK2, GRID = "#1f1f1f", "#6b6b6b", "#e7e7e7"
ALGOS = ["dijkstra", "astar", "bidirectional_astar", "weighted_astar"]
LABEL = {"dijkstra": "Dijkstra", "astar": "A*",
         "bidirectional_astar": "Bidirectional A*", "weighted_astar": "Weighted A* (w=1.5)"}
COLOR = {"dijkstra": "#257de0", "astar": "#f47230",
         "bidirectional_astar": "#00b894", "weighted_astar": "#f2a600"}
MARKER = {"dijkstra": "o", "astar": "s", "bidirectional_astar": "^", "weighted_astar": "D"}
LEVELS = ["none", "low", "medium", "high"]

plt.rcParams.update({
    "font.size": 10, "axes.edgecolor": GRID, "axes.labelcolor": INK2,
    "xtick.color": INK2, "ytick.color": INK2, "axes.titlecolor": INK,
    "axes.spines.top": False, "axes.spines.right": False,
    "axes.grid": True, "grid.color": GRID, "grid.linewidth": 0.8,
    "axes.axisbelow": True, "legend.frameon": False,
})

def finish(fig, ax, title, subtitle, name):
    ax.set_title(title, loc="left", fontsize=13, fontweight="bold", pad=24)
    ax.text(0, 1.02, subtitle, transform=ax.transAxes, color=INK2, fontsize=9.5, va="bottom")
    fig.tight_layout()
    for ext in ("png", "svg"):
        fig.savefig(f"{out}/{name}.{ext}", dpi=200, facecolor="white")
    plt.close(fig)

# ---------------------------------------------------- 1. nodes visited vs route length
base = df[df.incline == "none"].copy()
ref = base[base.algorithm == "dijkstra"].set_index("route").distance_m
base["walk_km"] = base.route.map(ref) / 1000
bins = np.arange(0, base.walk_km.max() + 1, 1.0)
base["bin"] = pd.cut(base.walk_km, bins)

fig, ax = plt.subplots(figsize=(8, 5))
for a in ALGOS:
    s = base[base.algorithm == a]
    ax.scatter(s.walk_km, s.visited, s=14, color=COLOR[a], alpha=0.25, linewidths=0)
    m = s.groupby("bin", observed=True).agg(x=("walk_km", "median"), y=("visited", "median"), n=("visited", "size"))
    m = m[m.n >= 3]
    ax.plot(m.x, m.y, color=COLOR[a], lw=2, marker=MARKER[a], ms=7,
            markeredgecolor="white", markeredgewidth=1.5, label=LABEL[a])
    ax.annotate(LABEL[a], (m.x.iloc[-1], m.y.iloc[-1]), xytext=(8, 0),
                textcoords="offset points", va="center", color=INK, fontsize=9)
ax.set_yscale("log")
ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:,.0f}"))
ax.set_xlabel("Walking distance of the optimal route (km)")
ax.set_ylabel("Nodes visited (log scale)")
ax.set_xlim(0, base.walk_km.max() + 0.6)
ax.legend(loc="lower right", fontsize=9)
finish(fig, ax, "Nodes visited grow with route length",
       "Each dot is one route (no incline); lines are the median per 1 km band. 114 routes, Exeter walking network.",
       "1_nodes_vs_distance")

# --------------------------------------------- 2. incline effect on search effort
fig, ax = plt.subplots(figsize=(7.5, 5))
x = np.arange(len(LEVELS))
for a in ALGOS[1:]:
    s = df[df.algorithm == a].groupby("incline").visited_vs_reference.mean().reindex(LEVELS) * 100
    ax.plot(x, s.values, color=COLOR[a], lw=2, marker=MARKER[a], ms=8,
            markeredgecolor="white", markeredgewidth=1.5, label=LABEL[a])
    ax.annotate(f"{LABEL[a]}  {s.iloc[-1]:.0f}%", (x[-1], s.iloc[-1]), xytext=(10, 0),
                textcoords="offset points", va="center", color=INK, fontsize=9)
    dy = {"astar": 5, "bidirectional_astar": -5, "weighted_astar": 0}[a]
    ax.annotate(f"{s.iloc[0]:.0f}%", (x[0], s.iloc[0]), xytext=(-10, dy),
                textcoords="offset points", va="center", ha="right", color=INK2, fontsize=9)
ax.axhline(100, color=COLOR["dijkstra"], lw=2)
ax.annotate("Dijkstra = 100% (no heuristic, unaffected by incline)", (x[0], 100),
            xytext=(0, 6), textcoords="offset points", va="bottom", color=INK, fontsize=9)
ax.set_xticks(x, ["None", "Low", "Medium", "High"])
ax.set_xlim(-0.5, len(LEVELS) - 1 + 1.9)
ax.set_ylim(0, 112)
ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}%"))
ax.set_xlabel("Incline impact setting")
ax.set_ylabel("Nodes visited, % of Dijkstra (mean)")
ax.legend(loc="center left", fontsize=9, bbox_to_anchor=(0.02, 0.62))
finish(fig, ax, "Hills weaken the straight-line heuristic",
       "Mean over 114 routes. The heuristic ignores climbing, so it guides the search less as climbing costs more.",
       "2_incline_effect")

# ---------------------------------------- 3. weighted A* cost ratio by distance band
w = df[(df.algorithm == "weighted_astar") & (df.incline == "none")].copy()
w["extra_pct"] = (w.cost_ratio - 1) * 100
bands = ["short", "medium", "long"]
names = {"short": "Short\n< 1 km", "medium": "Medium\n1–3 km", "long": "Long\n> 3 km"}
data = [w[w.band == b].extra_pct.values for b in bands]

fig, ax = plt.subplots(figsize=(7.5, 5))
bp = ax.boxplot(data, widths=0.45, patch_artist=True, showfliers=False,
                medianprops=dict(color=INK, lw=2),
                boxprops=dict(facecolor="#f2a600", alpha=0.35, edgecolor="#b07900", lw=1.2),
                whiskerprops=dict(color="#b07900", lw=1.2), capprops=dict(color="#b07900", lw=1.2))
rng = np.random.default_rng(0)
for i, d in enumerate(data, start=1):
    ax.scatter(i + rng.uniform(-0.14, 0.14, len(d)), d, s=22, color="#f2a600",
               edgecolors="white", linewidths=0.8, zorder=3)
    opt = (d < 1e-6).mean() * 100
    ax.annotate(f"median {np.median(d):.1f}%  ·  max {d.max():.1f}%\n{opt:.0f}% of routes optimal",
                (i, d.max()), xytext=(0, 10), textcoords="offset points",
                ha="center", va="bottom", color=INK, fontsize=8.5)
ax.set_xticks(range(1, 4), [names[b] for b in bands])
ax.set_ylim(-1, max(d.max() for d in data) * 1.35)
ax.yaxis.set_major_locator(MultipleLocator(5))
ax.yaxis.set_major_formatter(FuncFormatter(lambda v, _: f"{v:.0f}%"))
ax.set_ylabel("Extra cost over the optimal route")
ax.set_xlabel("Straight-line distance between start and end")
finish(fig, ax, "Weighted A* trades a few % of route length for speed",
       "No incline, 114 routes; each dot is one route. The theoretical worst case for w = 1.5 is +50%.",
       "3_weighted_astar_cost")
print("done")