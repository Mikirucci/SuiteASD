"use client";

import { Play } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { PhoneDevice } from "@/components/ui/frames";
import { VIDEO } from "@/content/home";

/** The presentation video in a phone: nothing is downloaded until the visitor presses play. */
export function PromoVideo() {
  const [playing, setPlaying] = useState(false);
  return (
    <PhoneDevice className="mx-auto w-56 sm:w-64">
      {playing ? (
        <video src={VIDEO.src} poster={VIDEO.poster} controls autoPlay playsInline preload="auto" className="size-full object-cover" />
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Guarda la presentazione di SuiteASD, ${VIDEO.seconds} secondi`}
          className="group relative block size-full"
        >
          <Image src={VIDEO.poster} alt="" fill sizes="256px" className="object-cover" />
          <span className="absolute inset-x-0 bottom-[17%] flex items-center justify-center">
            <span className="flex size-16 items-center justify-center rounded-full bg-primary text-white shadow-brand transition-transform duration-300 ease-soft group-hover:scale-110">
              <Play aria-hidden="true" className="ml-1 size-7" fill="currentColor" />
            </span>
          </span>
        </button>
      )}
    </PhoneDevice>
  );
}
