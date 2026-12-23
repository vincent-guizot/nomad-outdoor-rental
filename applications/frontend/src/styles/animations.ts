import type { Transition, Variants } from "framer-motion";

export const animationTransition: Transition = { duration: 0.22, ease: "easeOut" };

/** Arah adalah arah geraknya: scrollTop naik, scrollDown turun, dan seterusnya. */
export const animationStyles = {
  fadeIn: {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  },
  fadeOut: {
    hidden: { opacity: 1 },
    visible: { opacity: 0 },
    exit: { opacity: 0 },
  },
  scrollTop: {
    hidden: { y: 10, opacity: 1 },
    visible: { y: 0, opacity: 1 },
    exit: { y: -10, opacity: 0 },
  },
  scrollDown: {
    hidden: { y: -10, opacity: 1 },
    visible: { y: 0, opacity: 1 },
    exit: { y: 10, opacity: 0 },
  },
  scrollRight: {
    hidden: { x: -10, opacity: 1 },
    visible: { x: 0, opacity: 1 },
    exit: { x: 10, opacity: 0 },
  },
  scrollLeft: {
    hidden: { x: 10, opacity: 1 },
    visible: { x: 0, opacity: 1 },
    exit: { x: -10, opacity: 0 },
  },
  zoomIn: {
    hidden: { scale: 0.98, opacity: 0 },
    visible: { scale: 1, opacity: 1 },
    exit: { scale: 0.98, opacity: 0 },
  },
} satisfies Record<string, Variants>;

export type AnimationStyle = keyof typeof animationStyles;

/** Banner dan isi bergerak pendek; foto merapat perlahan tanpa animasi berulang. */
export const bannerAnimation: Variants = {
  hidden: { opacity: 0.92, y: 14 },
  visible: {
    opacity: 1, y: 0,
    transition: { duration: 0.4, ease: "easeOut", delayChildren: 0.06, staggerChildren: 0.06 },
  },
};

export const bannerContentAnimation: Variants = {
  hidden: { opacity: 0.85, x: -10 },
  visible: { opacity: 1, x: 0, transition: { duration: 0.4, ease: "easeOut" } },
};

export const bannerMediaAnimation: Variants = {
  hidden: { scale: 1.025 },
  visible: { scale: 1, transition: { duration: 0.65, ease: "easeOut" } },
};

/** Splash naik keluar layar sambil memudar; dialog ditutup setelah animasi selesai. */
export const splashScreenAnimation: Variants = {
  visible: { y: 0, opacity: 1 },
  exit: {
    ...animationStyles.scrollTop.exit,
    y: "-100%",
    transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] },
  },
};
