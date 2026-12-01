import { Chart, registerables } from "chart.js";

Chart.register(...registerables);
Chart.defaults.font.family = "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
Chart.defaults.color = "#6b7a99";
Chart.defaults.animation = { duration: 500, easing: "easeOutCubic" }; // crecimiento suave en cada actualización

export const COLORS = {
  blue: "#4f8cff", coral: "#ff7a8a", mint: "#34c9a1", violet: "#9b7bff", amber: "#ffb547",
};

// El eje X se ajusta solo a los lotes que existen: crece conforme llegan datos
export const xScale = {
  type: "linear",
  bounds: "data",
  grace: "2%",
  title: { display: true, text: "Lote (batch_id)" },
  ticks: { precision: 0, maxTicksLimit: 12 },
  grid: { color: "#e8edf7" },
};

// Puntos visibles mientras hay pocos datos; se ocultan cuando la línea ya es larga
export const dynRadius = (r = 3, max = 60) => (ctx) =>
  ctx.chart.data.datasets[ctx.datasetIndex].data.length <= max ? r : 0;

// Grosor de barra proporcional al número de lotes visibles
export const barWidth = (rows) => {
  if (!rows.length) return 8;
  const span = rows[rows.length - 1].batch_id - rows[0].batch_id + 1;
  return Math.max(2, Math.min(16, Math.floor((520 / Math.max(span, 1)) * 0.7)));
};

export const yScale = (text, extra = {}) => ({
  title: { display: true, text },
  grid: { color: "#e8edf7" },
  beginAtZero: true,
  grace: "10%",
  ...extra,
});

export const baseOptions = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: "nearest", axis: "x", intersect: false },
  plugins: { legend: { position: "bottom", labels: { usePointStyle: true } } },
};

export const pts = (rows, key, filter = () => true) =>
  rows.filter(filter).map((r) => ({ x: r.batch_id, y: r[key] }));
