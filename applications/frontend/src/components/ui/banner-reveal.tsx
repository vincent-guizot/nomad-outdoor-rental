"use client";

import { m, type HTMLMotionProps } from "framer-motion";
import { useBannerEntrance } from "@/hooks/use-banner-entrance";
import {
  bannerAnimation,
  bannerContentAnimation,
  bannerMediaAnimation,
} from "@/styles/animations";

type BannerProps = Omit<
  HTMLMotionProps<"section">,
  "initial" | "animate" | "variants" | "ref" | "whileInView"
>;

/** Menerima konten server sebagai children, tanpa mengubah seluruh page menjadi client. */
export function BannerReveal({ children, ...props }: BannerProps) {
  const { ref, ready } = useBannerEntrance();
  return (
    <m.section
      {...props}
      ref={ref}
      variants={bannerAnimation}
      initial="hidden"
      animate={ready ? "visible" : "hidden"}
    >
      {children}
    </m.section>
  );
}

export function BannerContent({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div className={className} variants={bannerContentAnimation}>
      {children}
    </m.div>
  );
}

export function BannerMedia({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <m.div className={className} variants={bannerMediaAnimation}>
      {children}
    </m.div>
  );
}
