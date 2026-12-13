"use client";

import { useState } from "react";
import { VIDEOS } from "@/data/videos";
import { youtube } from "@/data/exercises";
import { IconYoutube } from "./icons";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@/components/ui/drawer";

/** in-app YouTube player sheet with a fixed demo video per exercise: you never leave the app */
export function VideoSheet({ exId, name, open = true, onClose }: { exId: string; name: string; open?: boolean; onClose: () => void }) {
  const v = VIDEOS[exId];
  return (
    <Drawer open={open} onOpenChange={(o) => !o && onClose()}>
      <DrawerContent className="z-[60]">
        <DrawerHeader className="flex-row items-center gap-2">
          <IconYoutube size={22} />
          <DrawerTitle className="flex-1 truncate text-[17px]">{name}</DrawerTitle>
          <DrawerDescription className="sr-only">Demo video for {name}</DrawerDescription>
          <DrawerClose asChild>
            <Button variant="ghost" size="sm" className="text-primary">
              Done
            </Button>
          </DrawerClose>
        </DrawerHeader>
        <div className="px-4" style={{ paddingBottom: "calc(var(--safe-bottom) + 16px)" }}>
          <div className="relative aspect-video w-full overflow-hidden rounded-xl bg-black">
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
      </DrawerContent>
    </Drawer>
  );
}

/** button + sheet, usable from server components */
export function VideoButton({ exId, name, className = "" }: { exId: string; name: string; className?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button type="button" variant="outline" size="lg" onClick={() => setOpen(true)} className={className}>
        <IconYoutube size={22} /> Watch video
      </Button>
      {open && <VideoSheet exId={exId} name={name} onClose={() => setOpen(false)} />}
    </>
  );
}
