"use client";

import { useEffect, useId, useRef, type JSX } from "react";
import { usePathname } from "next/navigation";
import { GenrePicker, type CrateFilter } from "@/components/genre/GenrePicker";
import { Modal } from "@/components/ui/Modal";
import type { RootChannelItem } from "@/lib/crate-progress";

export interface CratePickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  rootGenres: readonly RootChannelItem[];
  totalTracks: number;
  activeChannelId?: string;
  initialRootId?: string;
  initialFilter?: CrateFilter;
  openNonce?: number;
  onSelectAllGenres?: () => void;
}

export function CratePickerModal({
  isOpen,
  onClose,
  rootGenres,
  totalTracks,
  activeChannelId,
  initialRootId,
  initialFilter,
  openNonce,
  onSelectAllGenres,
}: CratePickerModalProps): JSX.Element {
  const titleId = useId();
  const pathname = usePathname();
  const previousPathnameRef = useRef(pathname);
  const isOpenRef = useRef(isOpen);
  const onCloseRef = useRef(onClose);
  isOpenRef.current = isOpen;
  onCloseRef.current = onClose;

  useEffect(() => {
    if (previousPathnameRef.current !== pathname) {
      previousPathnameRef.current = pathname;
      if (isOpenRef.current) {
        onCloseRef.current();
      }
    }
  }, [pathname]);

  const handleSelectAllGenres =
    onSelectAllGenres !== undefined
      ? () => {
          onSelectAllGenres();
          onClose();
        }
      : undefined;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      titleId={titleId}
      headerText="Record crates"
      maxWidthClass="max-w-2xl"
      variant="drawer"
    >
      <div className="mt-4">
        <GenrePicker
          key={openNonce}
          rootGenres={rootGenres}
          totalTracks={totalTracks}
          activeChannelId={activeChannelId}
          initialRootId={initialRootId}
          initialFilter={initialFilter}
          onSelectAllGenres={handleSelectAllGenres}
        />
      </div>
    </Modal>
  );
}
