import styles from "@/presentation/styles/dashboard.module.css";

export default function DashboardLoading() {
  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#edf4fc",
        padding: 24,
      }}
      role="status"
      aria-live="polite"
    >
      <div
        className={styles.card}
        style={{
          maxWidth: 360,
          width: "100%",
          textAlign: "center",
          padding: "28px 24px",
        }}
      >
        <div className={styles.sectionTitle}>Loading workspace...</div>
        <p className={styles.sectionSubtitle} style={{ marginTop: 6 }}>
          Preparing your MediEdge AI dashboard.
        </p>
      </div>
    </div>
  );
}
