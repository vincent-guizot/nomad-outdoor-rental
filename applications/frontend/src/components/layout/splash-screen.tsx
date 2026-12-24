"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { m } from "framer-motion";
import { ArrowRight, BookOpen } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { ThemeSelect } from "@/components/shared/theme-select";
import { SocialLinks } from "@/components/shared/social-links";
import { Button } from "@/components/ui/button";
import { splashScreenAnimation } from "@/styles/animations";
import { useUiStore } from "@/store/ui-store";

/** Root layout tetap terpasang saat navigasi; intro muncul lagi pada dokumen baru/refresh. */
export function SplashScreen() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const exitingRef = useRef(false);
  const destinationRef = useRef<string | undefined>(undefined);
  const [exiting, setExiting] = useState(false);
  const router = useRouter();
  const setSplashOpen = useUiStore((state) => state.setSplashOpen);

  const enter = useCallback((destination?: string) => {
    if (!dialogRef.current?.open || exitingRef.current) return;
    exitingRef.current = true;
    destinationRef.current = destination;
    setExiting(true);
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    // /welcome sudah merupakan halaman intro tersendiri.
    if (!dialog) return;
    const { pathname } = window.location;
    if (
      pathname === "/welcome" ||
      pathname === "/login" ||
      pathname === "/register" ||
      pathname === "/admin" ||
      pathname.startsWith("/admin/")
    ) {
      setSplashOpen(false);
      return;
    }

    const previousOverflow = document.body.style.overflow;
    const restoreScroll = () => {
      if (!dialog.open) document.body.style.overflow = previousOverflow;
    };
    const onWheel = (event: WheelEvent) => {
      if (
        event.deltaY <= 0 ||
        dialog.scrollTop + dialog.clientHeight < dialog.scrollHeight - 1
      )
        return;
      // Gesture untuk menutup splash tidak ikut menggulir halaman di belakangnya.
      event.preventDefault();
      enter();
    };
    dialog.addEventListener("close", restoreScroll);
    dialog.addEventListener("wheel", onWheel, { passive: false });
    dialog.showModal();
    document.body.style.overflow = "hidden";

    return () => {
      dialog.removeEventListener("close", restoreScroll);
      dialog.removeEventListener("wheel", onWheel);
      dialog.close();
      restoreScroll();
    };
  }, [enter, setSplashOpen]);

  return (
    <m.dialog
      ref={dialogRef}
      initial={false}
      animate={exiting ? "exit" : "visible"}
      variants={splashScreenAnimation}
      onAnimationComplete={(animation) => {
        if (animation !== "exit") return;
        dialogRef.current?.close();
        setSplashOpen(false);
        if (destinationRef.current) router.push(destinationRef.current);
      }}
      onCancel={(event) => {
        event.preventDefault();
        enter();
      }}
      aria-labelledby="splash-title"
      aria-describedby="splash-description"
      aria-busy={exiting}
      className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto border-0 bg-brand-950 p-0 text-white backdrop:bg-transparent"
    >
      <div
        inert={exiting}
        className="relative isolate flex min-h-full flex-col px-6 py-5 sm:px-12 lg:px-20"
      >
        <Image
          src="/images/hero/camp-lake.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-20 object-cover object-[65%_center]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/65 via-black/30 to-black/10" />
        <header className="flex shrink-0 items-center justify-between gap-4">
          <Logo href={null} />
          <ThemeSelect />
        </header>

        <div className="my-auto max-w-xl py-10 sm:py-14">
          <h1
            id="splash-title"
            className="hero-title text-[clamp(3.5rem,7vw,6rem)]"
          >
            Gear for
            <br />
            the journey
          </h1>
          <p
            id="splash-description"
            className="mt-5 max-w-md text-base leading-relaxed text-white/90 sm:text-lg"
          >
            Premium outdoor gear for your next adventure.
            <br className="hidden sm:block" /> Trusted by explorers, built for
            the wild.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Button
              autoFocus
              onClick={() => enter()}
              size="lg"
              className="bg-brand-500 hover:bg-brand-600"
            >
              Explore Gear <ArrowRight size={18} />
            </Button>
            <Button onClick={() => enter("/journal")} size="lg" variant="glass">
              <BookOpen size={18} /> Discover Stories
            </Button>
          </div>
        </div>

        <button
          onClick={() => enter()}
          className="mx-auto mb-5 flex flex-col items-center gap-2 text-sm text-white/85 hover:text-white"
        >
          Scroll to explore
          <span
            aria-hidden
            className="flex h-7 w-[18px] justify-center rounded-full border border-white/80 pt-1.5"
          >
            <span className="h-1.5 w-0.5 rounded-full bg-white" />
          </span>
        </button>
        <footer className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4 text-xs text-white/70">
          <p>
            © {new Date().getFullYear()} Nomad Outdoor Gear. All rights
            reserved.
          </p>
          <SocialLinks />
        </footer>
      </div>
    </m.dialog>
  );
}
