export function ToastContainer({ toasts, onDismiss }) {
  if (!toasts || toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: "fixed",
        top: "20px",
        right: "20px",
        zIndex: 9999,
        display: "flex",
        flexDirection: "column",
        gap: "10px",
        maxWidth: "400px",
        width: "calc(100vw - 40px)",
        pointerEvents: "none"
      }}
    >
      {toasts.map((toast) => {
        const isError = toast.type === "error";
        const isWarning = toast.type === "warning";
        const isInfo = toast.type === "info";

        let bg = "#0f172a";
        let border = "#1e293b";
        let icon = "✅";

        if (isError) {
          bg = "#7f1d1d";
          border = "#991b1b";
          icon = "🚨";
        } else if (isWarning) {
          bg = "#78350f";
          border = "#92400e";
          icon = "⚠️";
        } else if (isInfo) {
          bg = "#1e3a8a";
          border = "#1e40af";
          icon = "ℹ️";
        }

        return (
          <div
            key={toast.id}
            style={{
              pointerEvents: "auto",
              background: bg,
              color: "#ffffff",
              border: `1px solid ${border}`,
              padding: "14px 18px",
              borderRadius: "12px",
              boxShadow: "0 10px 15px -3px rgba(0,0,0,0.2), 0 4px 6px -4px rgba(0,0,0,0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: "12px",
              fontSize: "14px",
              fontWeight: "500",
              animation: "toastIn 0.3s cubic-bezier(0.16, 1, 0.3, 1)"
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flex: 1 }}>
              <span style={{ fontSize: "16px" }}>{icon}</span>
              <span style={{ lineHeight: "1.4", wordBreak: "break-word" }}>{toast.message}</span>
            </div>
            {onDismiss && (
              <button
                onClick={() => onDismiss(toast.id)}
                style={{
                  background: "transparent",
                  border: "none",
                  color: "rgba(255,255,255,0.7)",
                  cursor: "pointer",
                  fontSize: "16px",
                  padding: "0 4px",
                  lineHeight: 1
                }}
                title="Dismiss"
              >
                ✕
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ToastContainer;
