interface SparklineChartProps {
  points: number[];
  strokeColor: string;
  fillColor: string;
  ariaLabel: string;
}

/**
 * Smooth SVG area sparkline used for patient counts, consultations, and registrations.
 */
export function SparklineChart({
  points,
  strokeColor,
  fillColor,
  ariaLabel,
}: SparklineChartProps) {
  const width = 280;
  const height = 56;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;

  const coords = points.map((value, idx) => {
    const x = (idx / Math.max(points.length - 1, 1)) * width;
    const y = height - 8 - ((value - min) / range) * (height - 16);
    return { x, y };
  });

  const linePath = coords
    .map((pt, i) => `${i === 0 ? "M" : "L"}${pt.x.toFixed(1)},${pt.y.toFixed(1)}`)
    .join(" ");
  const areaPath = `${linePath} L${width},${height} L0,${height} Z`;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      style={{ width: "100%", height: "54px", display: "block" }}
      role="img"
      aria-label={ariaLabel}
    >
      <path d={areaPath} fill={fillColor} />
      <path d={linePath} fill="none" stroke={strokeColor} strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

interface VitalsSeries {
  label: string;
  color: string;
  values: number[];
}

interface VitalsChartProps {
  labels: string[];
  series: VitalsSeries[];
}

/**
 * Multi-series SVG line chart for Nurse Patient Vitals (Heart Rate, BP, Temperature).
 */
export function VitalsMultiLineChart({ labels, series }: VitalsChartProps) {
  const width = 320;
  const height = 148;
  const padLeft = 28;
  const padBottom = 22;
  const chartW = width - padLeft - 10;
  const chartH = height - padBottom - 10;
  const min = 40;
  const max = 165;

  const toCoords = (vals: number[]) =>
    vals.map((val, i) => {
      const x = padLeft + (i / Math.max(vals.length - 1, 1)) * chartW;
      const y = 10 + chartH - ((val - min) / (max - min)) * chartH;
      return { x, y };
    });

  return (
    <div>
      <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginBottom: "8px", fontSize: "0.74rem", color: "#365075" }}>
        {series.map((s) => (
          <span key={s.label} style={{ display: "inline-flex", alignItems: "center", gap: "5px", fontWeight: 600 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", backgroundColor: s.color }} />
            {s.label}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} style={{ width: "100%", height: "145px", display: "block" }} role="img" aria-label="Patient vitals trend chart">
        {[40, 80, 120, 160].map((tick) => {
          const y = 10 + chartH - ((tick - min) / (max - min)) * chartH;
          return (
            <g key={tick}>
              <line x1={padLeft} y1={y} x2={width - 8} y2={y} stroke="#e2edf8" strokeWidth="1" />
              <text x="2" y={y + 3} fontSize="9" fill="#6880a0">{tick}</text>
            </g>
          );
        })}

        {series.map((s) => {
          const pts = toCoords(s.values);
          const d = pts.map((p, idx) => `${idx === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
          return (
            <g key={s.label}>
              <path d={d} fill="none" stroke={s.color} strokeWidth="2.2" strokeLinecap="round" />
              {pts.map((p, idx) => (
                <circle key={idx} cx={p.x} cy={p.y} r="2.8" fill="#ffffff" stroke={s.color} strokeWidth="1.8" />
              ))}
            </g>
          );
        })}

        {labels.map((lbl, idx) => {
          const x = padLeft + (idx / Math.max(labels.length - 1, 1)) * chartW;
          return (
            <text key={lbl} x={x} y={height - 4} fontSize="9" fill="#6880a0" textAnchor="middle">
              {lbl}
            </text>
          );
        })}
      </svg>
    </div>
  );
}

interface DonutChartProps {
  percentage: number;
  label?: string;
}

/**
 * Circular availability donut chart for Ambulance Status.
 */
export function DonutStatusChart({ percentage }: DonutChartProps) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (percentage / 100) * circumference;

  return (
    <svg viewBox="0 0 104 104" style={{ width: "102px", height: "102px", flexShrink: 0 }} role="img" aria-label={`Ambulance availability ${percentage}%`}>
      <defs>
        <linearGradient id="donutTealGrad" x1="0" y1="0" x2="104" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ea5e9" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>
      </defs>
      <circle cx="52" cy="52" r={radius} fill="none" stroke="#e2eef9" strokeWidth="12" />
      <circle
        cx="52"
        cy="52"
        r={radius}
        fill="none"
        stroke="url(#donutTealGrad)"
        strokeWidth="12"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform="rotate(-90 52 52)"
      />
      <text x="52" y="57" textAnchor="middle" fontSize="18" fontWeight="800" fill="#0b2450">
        {percentage}%
      </text>
    </svg>
  );
}
