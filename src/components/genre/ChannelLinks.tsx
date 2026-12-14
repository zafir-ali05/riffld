import type { JSX } from "react";
import { Check, Disc3, Infinity as InfinityIcon, Play, X } from "lucide-react";
import { TransitionLink } from "@/components/ui/TransitionLink";
import type { DailyRoundProgress } from "@/types/catalog";

export interface ChannelLinksProps {
  channelId: string;
  channelName: string;
  dailyEligible: boolean;
  progress?: DailyRoundProgress;
  showPractice?: boolean;
}

interface DailyLinkMeta {
  label: string;
  toneClass: string;
  icon: "daily" | "resume" | "won" | "lost";
}

function getDailyLinkMeta(progress?: DailyRoundProgress): DailyLinkMeta {
  if (progress?.status === "won") {
    return {
      label: "Sold",
      toneClass:
        "border-stamp-green/45 bg-stamp-green/12 text-stamp-green hover:bg-stamp-green/18",
      icon: "won",
    };
  }
  if (progress?.status === "lost") {
    return {
      label: "Missed",
      toneClass:
        "border-stamp-red/45 bg-stamp-red/12 text-stamp-red hover:bg-stamp-red/18",
      icon: "lost",
    };
  }
  if (
    progress !== undefined &&
    progress.status === "playing" &&
    progress.guesses.length > 0
  ) {
    return {
      label: "Resume",
      toneClass:
        "border-mustard/60 bg-mustard/20 text-ink hover:bg-mustard/30",
      icon: "resume",
    };
  }
  return {
    label: "Daily",
    toneClass:
      "border-label-red/70 bg-label-red text-sheet hover:bg-label-red/90",
    icon: "daily",
  };
}

function DailyLinkIcon({ icon }: { icon: DailyLinkMeta["icon"] }): JSX.Element {
  switch (icon) {
    case "won":
      return <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "lost":
      return <X className="h-3.5 w-3.5 shrink-0" strokeWidth={2} aria-hidden="true" />;
    case "resume":
      return <Play className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />;
    case "daily":
      return <Disc3 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} aria-hidden="true" />;
  }
}

const LINK_BASE_CLASS =
  "pressable inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 font-label text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function ChannelLinks({
  channelId,
  channelName,
  dailyEligible,
  progress,
  showPractice = true,
}: ChannelLinksProps): JSX.Element | null {
  if (!dailyEligible && !showPractice) {
    return null;
  }

  const encodedId = encodeURIComponent(channelId);
  const dailyMeta = getDailyLinkMeta(progress);

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {dailyEligible ? (
        <TransitionLink
          href={`/daily/${encodedId}`}
          ariaLabel={`${dailyMeta.label}, ${channelName}`}
          className={`${LINK_BASE_CLASS} ${dailyMeta.toneClass}`}
        >
          <DailyLinkIcon icon={dailyMeta.icon} />
          <span>{dailyMeta.label}</span>
        </TransitionLink>
      ) : null}

      {showPractice ? (
        <TransitionLink
          href={`/play/${encodedId}`}
          ariaLabel={`Practice, ${channelName}`}
          className={`${LINK_BASE_CLASS} border-ink/15 bg-sheet text-ink hover:border-ink/30 hover:bg-paper-dark/60`}
        >
          <InfinityIcon className="h-3.5 w-3.5 shrink-0 text-ink-muted" aria-hidden="true" />
          <span>Practice</span>
        </TransitionLink>
      ) : null}
    </div>
  );
}
