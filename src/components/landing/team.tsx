"use client";

import { useTranslations } from "next-intl";
import Image from "next/image";
import { useRef, useState } from "react";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SectionHeader, rich } from "@/components/landing/section-header";
import { PixelCritter } from "@/components/landing/pixel-claude";

const ease = [0.22, 1, 0.36, 1] as const;

// Portraits: a photo filling the tile, or a pixel Claude on the pastel tile until the photo is in.
// `fit` lines the faces up: Péter's sits a little lower in his photo, so a 4% zoom from the bottom lifts it level with Kristóf's.
const members = [
  { key: "peter", tint: "bg-clay/55", accent: "bg-clay", photo: "/team/peter.jpg", fit: "origin-bottom scale-[1.04]" },
  { key: "kristof", tint: "bg-olive/55", accent: "bg-olive", photo: "/team/kristof.jpg", fit: "" },
] as const;


type Member = (typeof members)[number];

function Portrait({ member, className }: { member: Member; className?: string }) {
  const { tint, photo, fit } = member;
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center overflow-hidden border", tint, className)}>
      {photo ? (
        <Image src={photo} alt="" fill sizes="112px" className={cn("object-cover object-top", fit)} />
      ) : (
        <PixelCritter className="h-8 w-11" />
      )}
    </span>
  );
}

/**
 * Two small, equal cards (portrait, name, role). A click opens the full profile in a dialog (Radix, the
 * shadcn Dialog pattern: focus trap, Escape, click outside); on phones it slides up as a bottom sheet.
 */
export function Team() {
  const t = useTranslations("team");
  const [openKey, setOpenKey] = useState<Member["key"] | null>(null);
  const open = members.find((member) => member.key === openKey);
  // no Dialog.Trigger (the dialog is shared), so focus goes back to the opening card by hand
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  return (
    <section id="team" className="py-16 md:py-32">
      <div className="mx-auto max-w-6xl px-6">
        <SectionHeader align="start" className="mx-0" eyebrow={t("label")} title={t.rich("title", rich)} subtitle={t("subtitle")} />

        <ul className="mt-12 grid gap-4 sm:grid-cols-2 md:mt-16 lg:max-w-4xl lg:gap-5">
          {members.map((member, i) => (
            <motion.li
              key={member.key}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.8, delay: i * 0.12, ease }}
            >
              <button
                type="button"
                onClick={(event) => {
                  triggerRef.current = event.currentTarget;
                  setOpenKey(member.key);
                }}
                aria-haspopup="dialog"
                className="group/card bg-card can-hover:hover:border-foreground/20 flex w-full cursor-pointer items-center gap-4 rounded-[1.75rem] border p-4 text-left transition-colors duration-300 md:gap-5 md:p-5"
              >
                <Portrait member={member} className="size-16 rounded-2xl md:size-20" />
                <span className="min-w-0 flex-1">
                  <span className="block text-lg font-medium tracking-tight md:text-xl">{t(`members.${member.key}.name`)}</span>
                  <span className="text-muted-foreground block text-sm md:text-base">{t(`members.${member.key}.role`)}</span>
                  <span className="text-foreground/75 mt-2 flex items-center gap-1.5 text-sm font-medium">
                    {t("more")}
                    <span aria-hidden="true" className={cn("block h-0.5 w-4 rounded-full transition-all duration-500 can-hover:group-hover/card:w-8", member.accent)} />
                  </span>
                </span>
                {/* the site's CTA disc: turns -45° on hover */}
                <span aria-hidden="true" className="bg-background flex size-10 shrink-0 items-center justify-center rounded-full border transition-transform duration-500 can-hover:group-hover/card:-rotate-45">
                  <ArrowRight className="size-4" />
                </span>
              </button>
            </motion.li>
          ))}
        </ul>
      </div>

      <Dialog.Root open={!!open} onOpenChange={(value) => !value && setOpenKey(null)}>
        <AnimatePresence>
          {open && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild forceMount>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-foreground/25 fixed inset-0 z-50 backdrop-blur-sm dark:bg-black/50"
                />
              </Dialog.Overlay>
              <Dialog.Content
                asChild
                forceMount
                onCloseAutoFocus={(event) => {
                  event.preventDefault();
                  triggerRef.current?.focus();
                }}
              >
                <motion.div
                  initial={{ opacity: 0, y: 32 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 24 }}
                  transition={{ duration: 0.45, ease }}
                  className="bg-card fixed inset-x-0 bottom-0 z-50 max-h-[85dvh] overflow-y-auto overscroll-contain rounded-t-[2rem] border p-6 shadow-2xl outline-none sm:inset-x-6 sm:top-1/2 sm:bottom-auto sm:mx-auto sm:max-w-xl sm:-translate-y-1/2 sm:rounded-[2rem] sm:p-8"
                >
                  {/* sheet handle on phones */}
                  <span aria-hidden="true" className="bg-foreground/15 mx-auto -mt-2 mb-5 block h-1 w-10 rounded-full sm:hidden" />

                  <div className="flex items-start gap-5">
                    <Portrait member={open} className="size-20 rounded-2xl sm:size-24 sm:rounded-3xl" />
                    <div className="min-w-0 flex-1 space-y-1.5 pt-1">
                      <Dialog.Title className="text-2xl font-medium tracking-tight">{t(`members.${open.key}.name`)}</Dialog.Title>
                      <span aria-hidden="true" className={cn("block h-0.5 w-10 rounded-full", open.accent)} />
                      <Dialog.Description className="text-muted-foreground">{t(`members.${open.key}.role`)}</Dialog.Description>
                    </div>
                    <Dialog.Close
                      aria-label={t("close")}
                      className="text-muted-foreground hover:text-foreground hover:bg-foreground/5 -mt-1 -mr-1 shrink-0 cursor-pointer rounded-full p-2 transition-colors"
                    >
                      <X className="size-5" />
                    </Dialog.Close>
                  </div>

                  {/* lead, then the bio as plain paragraphs */}
                  <p className="mt-6 text-lg leading-snug font-medium tracking-tight text-pretty">{t(`members.${open.key}.lead`)}</p>
                  <div className="text-foreground/75 mt-3 space-y-3 leading-relaxed text-pretty">
                    {(t.raw(`members.${open.key}.bio`) as string[]).map((paragraph) => (
                      <p key={paragraph.slice(0, 24)}>{paragraph}</p>
                    ))}
                  </div>

                  {/* quiet certification tag */}
                  <div className="border-foreground/10 text-muted-foreground mt-6 inline-flex items-center gap-2 rounded-full border py-1 pr-3 pl-2 text-xs">
                    <PixelCritter className="h-2.5 w-3.5" />
                    <span>
                      <span className="text-foreground/80 font-medium">{t("certified.title")}</span> {t("certified.subtitle")}
                    </span>
                  </div>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </section>
  );
}
