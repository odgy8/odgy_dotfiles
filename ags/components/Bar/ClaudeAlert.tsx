import {
  STALE_MINUTES,
  claudeAlert,
  clearClaudeAlert,
  clearHeartbeat,
  heartbeatAge,
} from "./alertFlag";

// Hidden until ~/.cache/claude-alert exists. Click to acknowledge and clear it.
export default function ClaudeAlert() {
  return (
    <box spacing={4}>
      <button
        class={heartbeatAge.as((m) =>
          m >= STALE_MINUTES ? "monitor-dot stale" : "monitor-dot",
        )}
        visible={heartbeatAge.as((m) => m >= 0)}
        tooltipText={heartbeatAge.as((m) =>
          m >= STALE_MINUTES
            ? `Monitor stalled - last check ${m}m ago\n\nClick to clear`
            : `Monitor running - last check ${m}m ago`,
        )}
        onClicked={() => clearHeartbeat()}
      >
        <label label="●" />
      </button>

      <button
        class="disk-warning-btn"
        visible={claudeAlert.as((a) => a !== "")}
        tooltipText={claudeAlert.as((a) => `${a}\n\nClick to clear`)}
        onClicked={() => clearClaudeAlert()}
      >
        <label label="󰀦 Claude" />
      </button>
    </box>
  );
}
