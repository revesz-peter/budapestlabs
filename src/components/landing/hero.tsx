"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Check } from "lucide-react";
import { PixelCritter } from "@/components/landing/pixel-claude";
import { useTranslations } from "next-intl";
import { motion, useScroll, useTransform, type Variants } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Contours } from "@/components/motion-primitives/contours";
import { RollText } from "@/components/motion-primitives/roll-text";
import { keepHyphens } from "@/lib/utils";

const ease = [0.22, 1, 0.36, 1] as const;

const riseVariants: Variants = {
  hidden: { y: "110%" },
  visible: (i: number) => ({
    y: 0,
    transition: { delay: 0.1 + i * 0.06, duration: 0.9, ease },
  }),
};

const fadeUp = (delay: number) => ({
  initial: { opacity: 0, y: 14 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.8, ease },
});

/** Headline words rise from behind a mask; the <em> phrase gets an ochre highlighter sweep. */
function HeroTitle({ text }: { text: string }) {
  const match = text.match(/^(.*?)<em>(.*?)<\/em>(.*)$/);
  const [before, emphasis, after] = match ? match.slice(1) : [text, "", ""];
  // punctuation right after the phrase stays glued to it, so it never wraps onto its own line
  const punctuation = after.match(/^[.,!?:;]+/)?.[0] ?? "";
  const rest = after.slice(punctuation.length);

  let index = 0;
  const words = (part: string): ReactNode[] =>
    part
      .split(/(\s+)/)
      .filter(Boolean)
      .map((word) =>
        /^\s+$/.test(word) ? (
          " "
        ) : (
          // padding keeps descenders and italic overhang inside the mask
          <span key={index} className="-mx-[0.06em] inline-block overflow-hidden px-[0.06em] pb-[0.14em] -mb-[0.14em] align-bottom">
            <motion.span custom={index++} variants={riseVariants} className="inline-block">
              {word}
            </motion.span>
          </span>
        )
      );

  return (
    <motion.h1
      initial="hidden"
      animate="visible"
      aria-label={`${before}${emphasis}${after}`}
      className="max-w-3xl text-balance text-[2.1rem] leading-[1.06] font-medium tracking-[-0.035em] sm:text-5xl lg:text-6xl"
    >
      <span aria-hidden="true">
        {words(before)}
        {emphasis && (
          <span className="whitespace-nowrap">
            <em className="relative isolate inline-block">
              <motion.span
                className="bg-ochre absolute inset-x-[-0.02em] bottom-[0.1em] -z-10 h-[0.42em] origin-left rounded-[0.12em] opacity-80 dark:opacity-60"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ delay: 0.9, duration: 0.9, ease }}
              />
              {words(emphasis)}
            </em>
            {words(punctuation)}
          </span>
        )}
        {words(rest)}
      </span>
    </motion.h1>
  );
}

export function Hero() {
  const t = useTranslations("hero");
  const trust = t.raw("trust") as string[];

  // the rings drift slower than the page scrolls: a quiet depth cue
  const { scrollY } = useScroll();
  const contourY = useTransform(scrollY, [0, 800], [0, 140]);

  return (
    <section className="relative overflow-hidden">
      {/* the contour rings from further down the page, denser here: the main cluster with the ochre sun grows
          out of the top right corner, a quieter one out of the bottom left */}
      <motion.div aria-hidden="true" style={{ y: contourY }} className="pointer-events-none absolute inset-0">
        <Contours
          sun
          rings={20}
          className="absolute -top-72 -right-68 size-160 opacity-80 sm:-top-56 sm:-right-52 sm:size-200 sm:opacity-60 lg:-top-64 lg:-right-56 lg:size-216 lg:opacity-90"
        />
        <Contours seed={2.4} rings={12} className="absolute -bottom-72 -left-64 size-160 opacity-60" />
      </motion.div>
      <div aria-hidden="true" className="from-background pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-t to-transparent" />

      {/* off centre: the text keeps to the left, the open right side belongs to the rings */}
      <div className="relative z-10 mx-auto flex min-h-[92svh] max-w-6xl flex-col items-start justify-center px-6 pt-32 pb-20 lg:pt-36 lg:pb-32">
        <motion.div {...fadeUp(0)}>
          <Link
            href="#ai"
            className="bg-background/70 hover:border-brand/40 group mb-8 inline-flex w-fit items-center gap-3 rounded-full border p-1 pl-4 backdrop-blur transition-colors duration-300"
          >
            <span className="text-foreground flex items-center gap-2 text-sm">
              <span className="bg-brand size-1.5 shrink-0 rounded-full" />
              {t("badge")}
            </span>
            <span className="bg-sand flex size-7 shrink-0 items-center justify-center rounded-full transition-transform duration-500 group-hover:-rotate-45">
              <ArrowRight className="size-3.5" />
            </span>
          </Link>
        </motion.div>

        <HeroTitle text={t.raw("title") as string} />

        <motion.p
          {...fadeUp(0.6)}
          className="text-muted-foreground mt-7 max-w-xl text-base leading-relaxed text-pretty whitespace-pre-line md:text-lg"
        >
          {keepHyphens(t("subtitle"))}
        </motion.p>

        <motion.div {...fadeUp(0.8)} className="mt-10 flex flex-col items-start gap-3 sm:flex-row sm:items-center">
          <Button asChild size="lg" className="group/roll h-12 rounded-full py-1.5 pr-1.5 pl-6 text-base">
            <Link href="#contact">
              <RollText>{t("cta")}</RollText>
              <span className="bg-brand text-brand-foreground ml-2 flex size-9 items-center justify-center rounded-full transition-transform duration-500 group-hover/roll:-rotate-45">
                <ArrowRight className="size-4" />
              </span>
            </Link>
          </Button>
          <Button
            asChild
            size="lg"
            variant="ghost"
            className="group/roll hover:bg-sand bg-background/80 relative h-12 rounded-full border px-5 text-base"
          >
            <Link href="https://cal.com/budapestlabs" target="_blank" rel="noopener noreferrer">
              {/* easter egg: a critter peeks over the button's top edge on hover */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-6 bottom-full translate-y-2 opacity-0 transition-[translate,opacity] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] can-hover:group-hover/roll:translate-y-0.5 can-hover:group-hover/roll:opacity-100 motion-reduce:transition-none"
              >
                <PixelCritter className="h-3.5 w-4.5" />
              </span>
              <CalendarDays className="text-muted-foreground" />
              <RollText>{t("demo")}</RollText>
            </Link>
          </Button>
        </motion.div>

        <motion.ul
          {...fadeUp(1)}
          className="text-muted-foreground mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm"
        >
          {trust.map((item) => (
            <li key={item} className="flex items-center gap-2">
              <Check className="text-brand-2 size-4" strokeWidth={2.25} />
              {item}
            </li>
          ))}
        </motion.ul>
      </div>

    </section>
  );
}
