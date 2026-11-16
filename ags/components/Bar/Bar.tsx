// Package imports
import { Astal, Gdk } from "ags/gtk4";
import { type Setter, createComputed } from "ags";

// Style imports
import BarCss from "./Bar.css";

import Section from "../../widgets/Section";
import Workspaces from "../Workspaces/Workspaces";
import Clock from "../../widgets/Clock";
import Minimized from "../Minimized/Minimized";
import { sourceMute, toggleDefaultSourceMute } from "../Volume/volumeControl";
import DiskWarning from "./DiskWarning";
import MediaButton from "../Media/MediaButton";
import { DISK_CRITICAL_PERCENT, diskUsedPercent } from "./diskUsage";
import ClaudeAlert from "./ClaudeAlert";
import { STALE_MINUTES, claudeAlert, heartbeatAge } from "./alertFlag";
import RecordingIndicator from "../Capture/RecordingIndicator";
import PrivacyIndicator from "../Privacy/PrivacyIndicator";
import DivergeNow from "../Diverge/DivergeNow";

interface BarProps {
  setIsVolumeOpen: Setter<boolean>;
  setIsConnectivityOpen: Setter<boolean>;
  setIsSystemOpen: Setter<boolean>;
  setIsCalendarOpen: Setter<boolean>;
  setIsCenterTrayOpen: Setter<boolean>;
  setIsMediaOpen: Setter<boolean>;
  setIsCaptureOpen: Setter<boolean>;
  setIsControlCentreOpen: Setter<boolean>;
  setIsOverviewOpen: Setter<boolean>;
  monitor: number;
}

export default function Bar({
  setIsVolumeOpen,
  setIsConnectivityOpen,
  setIsSystemOpen,
  setIsCalendarOpen,
  setIsCenterTrayOpen,
  setIsMediaOpen,
  setIsCaptureOpen,
  setIsControlCentreOpen,
  setIsOverviewOpen,
  monitor = 0,
}: BarProps) {
  const anchor = Astal.WindowAnchor;
  const exlusivity = Astal.Exclusivity;
  const connector = (
    Gdk.Display.get_default()?.get_monitors().get_item(monitor) as Gdk.Monitor | null
  )?.get_connector();

  const LeftSection = () => (
    <box spacing={8}>
      <button
        class="bar-icon-btn"
        tooltipText="Mission Control"
        onClicked={() => setIsOverviewOpen(true)}
      >
        <label label="󰕰" />
      </button>
      <Workspaces />
    </box>
  );

  const CenterSection = () => (
    <box spacing={6}>
      <Minimized />

      <button
        class="bar-icon-btn"
        tooltipText={sourceMute.as((m) => (m ? "Unmute mic" : "Mute mic"))}
        onClicked={() => toggleDefaultSourceMute().catch(console.error)}
      >
        <label label={sourceMute.as((m) => (m ? "󰍭" : "󰍬"))} />
      </button>

      {connector !== "HDMI-A-1" && <DivergeNow />}

      <button class="bar-clock-btn" onClicked={() => setIsCalendarOpen(true)}>
        <Clock />
      </button>

      {connector !== "HDMI-A-1" && (
        <MediaButton onClicked={() => setIsMediaOpen(true)} />
      )}

      <button class="bar-tray-btn" onClicked={() => setIsCenterTrayOpen(true)}>
        <label label="󰀻" />
      </button>
    </box>
  );

  const RightSection = () => (
    <box spacing={8}>
      <ClaudeAlert />

      <DiskWarning />

      <PrivacyIndicator />

      <RecordingIndicator />

      <button
        class="bar-icon-btn"
        tooltipText="Screenshot / record"
        onClicked={() => setIsCaptureOpen(true)}
      >
        <label label="󰄀" />
      </button>

      <button
        class="bar-icon-btn"
        tooltipText="Volume"
        onClicked={() => setIsVolumeOpen(true)}
      >
        <label label="󰕾" />
      </button>

      <button
        class="bar-icon-btn"
        tooltipText="Connectivity"
        onClicked={() => setIsConnectivityOpen(true)}
      >
        <label label="󰤨" />
      </button>

      <button
        class="bar-icon-btn"
        tooltipText="Control Centre"
        onClicked={() => setIsControlCentreOpen(true)}
      >
        <label label="󰜬" />
      </button>

      <button
        class="bar-icon-btn"
        tooltipText="System"
        onClicked={() => setIsSystemOpen(true)}
      >
        <label label="󰐥" />
      </button>
    </box>
  );

  return (
    <window
      css={BarCss}
      visible
      monitor={monitor}
      anchor={anchor.TOP | anchor.LEFT | anchor.RIGHT}
      class={createComputed(() =>
        diskUsedPercent() >= DISK_CRITICAL_PERCENT || claudeAlert() !== ""
          ? "bar bar-container disk-critical"
          : heartbeatAge() >= STALE_MINUTES
            ? "bar bar-container monitor-stale"
            : "bar bar-container",
      )}
      exclusivity={exlusivity.EXCLUSIVE}
    >
      <centerbox
        startWidget={<Section content={<LeftSection />} />}

        centerWidget={<Section content={<CenterSection />} />}

        endWidget={<Section content={<RightSection />} />}
      />
    </window>
  );
}
