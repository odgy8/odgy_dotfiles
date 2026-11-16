import GLib from "gi://GLib";
import { createState } from "ags";

// Anything (e.g. a Claude monitor loop) can raise the red bar by writing a reason
// to this file. Deleting it clears the alert.
const ALERT_PATH = `${GLib.get_home_dir()}/.cache/claude-alert`;

// The monitor writes a unix timestamp here every run. Older than STALE_MINUTES means it stalled.
const HEARTBEAT_PATH = `${GLib.get_home_dir()}/.cache/claude-heartbeat`;
export const STALE_MINUTES = 25;

// Empty string means no alert.
function readAlert(): string {
  try {
    const [ok, bytes] = GLib.file_get_contents(ALERT_PATH);
    if (!ok) return "";
    const text = new TextDecoder().decode(bytes).trim();
    return text || "Claude alert";
  } catch {
    return "";
  }
}

// Minutes since the last heartbeat, or -1 if there's no heartbeat file.
function readHeartbeatAge(): number {
  try {
    const [ok, bytes] = GLib.file_get_contents(HEARTBEAT_PATH);
    if (!ok) return -1;
    const last = Number(new TextDecoder().decode(bytes).trim());
    if (!last) return -1;
    return Math.floor((Date.now() / 1000 - last) / 60);
  } catch {
    return -1;
  }
}

const [claudeAlert, setClaudeAlert] = createState(readAlert());
const [heartbeatAge, setHeartbeatAge] = createState(readHeartbeatAge());

export { claudeAlert, heartbeatAge };

export function clearClaudeAlert() {
  GLib.unlink(ALERT_PATH);
  setClaudeAlert("");
}

export function clearHeartbeat() {
  GLib.unlink(HEARTBEAT_PATH);
  setHeartbeatAge(-1);
}

GLib.timeout_add_seconds(GLib.PRIORITY_DEFAULT, 5, () => {
  setClaudeAlert(readAlert());
  setHeartbeatAge(readHeartbeatAge());
  return GLib.SOURCE_CONTINUE;
});
