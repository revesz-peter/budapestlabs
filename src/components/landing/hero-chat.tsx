"use client";

import { useEffect, useState } from "react";
import { ArrowUp, Lock, ShieldCheck, Sparkles } from "lucide-react";
import { useTranslations } from "next-intl";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const ease = [0.22, 1, 0.36, 1] as const;

type DemoItem = { question: string; answer: string; source: string };
type Phase = "typing" | "thinking" | "answer";

/** Small note pinned to the chat card's corner: the safety promise at a glance. */
export function SafetyNote({ title, body }: { title: string; body: string }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.8, delay: 1.5, ease }}
      className="bg-background absolute -right-3 bottom-[4.25rem] z-10 sm:bottom-24 flex items-center gap-3 rounded-2xl border py-3 pr-5 pl-3 shadow-xl shadow-foreground/10 sm:-right-12 dark:shadow-black/50"
    >
      <span className="bg-olive flex size-9 shrink-0 items-center justify-center rounded-xl">
        <ShieldCheck className="size-4.5" strokeWidth={1.75} />
      </span>
      <span className="leading-tight">
        <span className="block text-sm font-semibold">{title}</span>
        <span className="text-muted-foreground block text-xs">{body}</span>
      </span>
    </motion.div>
  );
}

/** The live-typing demo chat that used to fill the hero's right column. Currently unused (the dunes took its place): keep it. */
export function HeroChat() {
  const t = useTranslations("hero.chat");
  const items = t.raw("items") as DemoItem[];
  const reduceMotion = useReducedMotion();

  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState(0);
  const [phase, setPhase] = useState<Phase>("typing");

  const item = items[index];

  // typing the question -> thinking -> answer -> next question
  useEffect(() => {
    if (reduceMotion) return;

    if (phase === "typing") {
      const done = typed >= item.question.length;
      const timer = setTimeout(
        () => (done ? setPhase("thinking") : setTyped((count) => count + 1)),
        done ? 250 : 32
      );
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(
      () => {
        if (phase === "thinking") {
          setPhase("answer");
        } else {
          setIndex((i) => (i + 1) % items.length);
          setTyped(0);
          setPhase("typing");
        }
      },
      phase === "thinking" ? 900 : 5200
    );
    return () => clearTimeout(timer);
  }, [phase, typed, item.question.length, items.length, reduceMotion]);

  const shownPhase: Phase = reduceMotion ? "answer" : phase;
  const question = reduceMotion ? item.question : item.question.slice(0, typed);

  return (
    <div className="relative mx-auto w-full max-w-md lg:mr-0">
      <SafetyNote title={t("noteTitle")} body={t("noteBody")} />

      <div className="glass relative rounded-[1.75rem]">
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-3">
            <span className="from-brand to-ochre flex size-10 items-center justify-center rounded-full bg-linear-to-br">
              <Sparkles className="text-brand-foreground size-4" />
            </span>
            <div>
              <p className="text-sm font-medium">{t("assistant")}</p>
              <p className="text-muted-foreground flex items-center gap-1.5 text-xs">
                <span className="bg-brand-2 size-1.5 rounded-full" />
                {t("status")}
              </p>
            </div>
          </div>
          <span className="bg-sand text-muted-foreground rounded-full px-2.5 py-0.5 text-xs">
            {t("label")}
          </span>
        </div>

        <div className="flex h-72 flex-col gap-4 p-5">
          <p className="bg-foreground text-background ml-auto min-h-10 w-fit max-w-[85%] rounded-2xl rounded-br-sm px-4 py-2.5 text-sm">
            {question}
            {shownPhase === "typing" && (
              <span className="animate-blink ml-0.5 inline-block h-3.5 w-px translate-y-0.5 bg-current" />
            )}
          </p>

          <AnimatePresence mode="wait">
            {shownPhase === "thinking" && (
              <motion.div
                key={`thinking-${index}`}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                className="bg-sand flex w-fit gap-1 rounded-2xl rounded-bl-sm px-4 py-3.5"
              >
                {[0, 1, 2].map((dot) => (
                  <motion.span
                    key={dot}
                    className="bg-foreground/50 size-1.5 rounded-full"
                    animate={{ scale: [1, 1.5, 1], opacity: [0.4, 1, 0.4] }}
                    transition={{ duration: 0.9, repeat: Infinity, delay: dot * 0.15 }}
                  />
                ))}
              </motion.div>
            )}
            {shownPhase === "answer" && (
              <motion.div
                key={`answer-${index}`}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 8 }}
                transition={{ duration: 0.5, ease }}
                className="max-w-[92%] space-y-2"
              >
                <p className="bg-sand rounded-2xl rounded-bl-sm px-4 py-3 text-sm leading-relaxed">
                  {item.answer}
                </p>
                <p className="text-muted-foreground flex items-center gap-1.5 pl-1 text-xs">
                  <Lock className="size-3" />
                  {item.source}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="border-t p-3">
          <div className="bg-background/70 flex items-center justify-between rounded-full border py-1.5 pr-1.5 pl-4">
            <span className="text-muted-foreground truncate text-sm">{t("placeholder")}</span>
            <span className="bg-brand text-brand-foreground flex size-7 shrink-0 items-center justify-center rounded-full">
              <ArrowUp className="size-3.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
