import type { JSX } from "react";
import { Check, Disc3, Infinity as InfinityIcon, Play, X } from "lucide-react";
import { TransitionLink } from "@/components/ui/TransitionLink";
import type { DailyRoundProgress } from "@/types/catalog";

export interface ChannelLinksProps {
  channelId: string;
  channelName: string;
  dailyEligible: boolean;
  progress?: DailyRoundProgress;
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
      toneClass: "bg-stamp-green text-paper",
      icon: "won",
    };
  }
  if (progress?.status === "lost") {
    return {
      label: "Missed",
      toneClass: "bg-stamp-red text-paper",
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
      toneClass: "bg-mustard text-ink",
      icon: "resume",
    };
  }
  return {
    label: "Daily",
    toneClass: "bg-label-red text-paper",
    icon: "daily",
  };
}

function DailyLinkIcon({ icon }: { icon: DailyLinkMeta["icon"] }): JSX.Element {
  switch (icon) {
    case "won":
      return <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />;
    case "lost":
      return <X className="h-3.5 w-3.5 shrink-0" strokeWidth={2.5} aria-hidden="true" />;
    case "resume":
      return <Play className="h-3.5 w-3.5 shrink-0 fill-current" aria-hidden="true" />;
    case "daily":
      return <Disc3 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />;
  }
}

const LINK_BASE_CLASS =
  "pressable inline-flex items-center gap-1.5 rounded-md border-2 border-ink px-2.5 py-1.5 font-label text-xs font-bold uppercase tracking-wide whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink";

export function ChannelLinks({
  channelId,
  channelName,
  dailyEligible,
  progress,
}: ChannelLinksProps): JSX.Element {
  const encodedId = encodeURIComponent(channelId);
  const dailyMeta = getDailyLinkMeta(progress);

  return (
    <div className="flex flex-wrap items-center gap-2">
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

      <TransitionLink
        href={`/play/${encodedId}`}
        ariaLabel={`Practice, ${channelName}`}
        className={`${LINK_BASE_CLASS} bg-paper text-ink hover:bg-paper-dark`}
      >
        <InfinityIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span>Practice</span>
      </TransitionLink>
    </div>
  );
}
