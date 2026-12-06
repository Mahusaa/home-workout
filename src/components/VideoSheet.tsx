"use client";

import { useState } from "react";
import { VIDEOS } from "@/data/videos";
import { youtube } from "@/data/exercises";
import { IconYoutube } from "./icons";

/** in-app YouTube player sheet with a fixed demo video per exercise: you never leave the app */
export function VideoSheet({ exId, name, onClose }: { exId: string; name: string; onClose: () => void }) {
  const v = VIDEOS[exId];
  return (
    <div className="fixed inset-0 z-[60] flex items-end bg-black/40" onClick={onClose}>
      <div
        className="glass-strong rise mx-auto w-full max-w-[480px] rounded-t-[28px] p-4"
        style={{ paddingBottom: "calc(var(--safe-bottom) + 16px)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[rgba(60,60,67,.2)]" />
        <div className="mb-3 flex items-center gap-2">
          <IconYoutube size={22} />
          <p className="flex-1 truncate text-[17px] font-semibold">{name}</p>
          <button onClick={onClose} className="text-accent text-[16px] font-semibold">
            Done
          </button>
        </div>
        <div className="relative aspect-video w-full overflow-hidden rounded-[16px] bg-black">
          {v ? (
            <iframe
              className="absolute inset-0 h-full w-full"
              src={`https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&playsinline=1&rel=0&modestbranding=1`}
              title={v.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <a href={youtube(name)} target="_blank" rel="noopener noreferrer" className="absolute inset-0 grid place-items-center text-[15px] text-white">
              Search on YouTube
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

/** button + sheet, usable from server components */
export function VideoButton({ exId, name, className = "" }: { exId: string; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`btn btn-ghost whitespace-nowrap ${className}`}>
        <IconYoutube size={22} /> Watch video
      </button>
      {open && <VideoSheet exId={exId} name={name} onClose={() => setOpen(false)} />}
    </>
  );
}
