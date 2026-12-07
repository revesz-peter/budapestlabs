"use client";

import { useTranslations } from "next-intl";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Send, Check } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod/v4";
import { zodResolver } from "@hookform/resolvers/zod";
import { SectionHeader, rich } from "@/components/landing/section-header";
import { Contours } from "@/components/motion-primitives/contours";
import { RollText } from "@/components/motion-primitives/roll-text";
import { serviceKeys } from "@/components/landing/services";

const schema = z.object({
  name: z.string().min(1),
  email: z.email(),
  phone: z.string().optional(),
  business: z.string().optional(),
  interest: z.string().optional(),
  message: z.string().optional(),
  website: z.string().optional(),
});

type FormData = z.infer<typeof schema>;

const inputBase =
  "h-11 rounded-2xl bg-background/70 text-foreground placeholder:text-muted-foreground focus:border-brand/50 transition-all duration-200";

function FieldError({ id, message }: { id: string; message?: string }) {
  return (
    <AnimatePresence>
      {message && (
        <motion.p
          id={id}
          initial={{ opacity: 0, y: -4, height: 0 }}
          animate={{ opacity: 1, y: 0, height: "auto" }}
          exit={{ opacity: 0, y: -4, height: 0 }}
          transition={{ duration: 0.2 }}
          className="text-destructive text-xs"
        >
          {message}
        </motion.p>
      )}
    </AnimatePresence>
  );
}

export function Contact() {
  const t = useTranslations("contact");
  const tServices = useTranslations("services");
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState(false);
  // the form is swapped for the thank-you note, so keyboard focus moves to its heading
  const successRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (submitted) successRef.current?.focus();
  }, [submitted]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
  });

  async function onSubmit(data: FormData) {
    setSubmitError(false);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error();
      setSubmitted(true);
    } catch {
      setSubmitError(true);
    }
  }

  return (
    <section id="contact" className="relative overflow-hidden py-16 md:py-32">
      <Contours seed={3.1} className="pointer-events-none absolute -bottom-64 -left-56 size-180 opacity-70" />
      <Contours seed={0.7} rings={7} className="pointer-events-none absolute -top-24 -right-48 size-120 opacity-50" />
      <div className="relative mx-auto max-w-5xl px-6">
        <SectionHeader
          className="mb-8 md:mb-12"
          eyebrow={t("label")}
          title={t.rich("title", rich)}
          subtitle={t("subtitle")}
        >
          <p className="text-sm text-muted-foreground">
            {t("consultOr")}{" "}
            <a
              href="https://cal.com/budapestlabs"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline decoration-brand/50 underline-offset-4 transition-colors hover:decoration-brand"
            >
              {t("consult")}
            </a>
          </p>
        </SectionHeader>

        <div className="mx-auto max-w-2xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5, ease: "easeOut" }}
          >
          {submitted ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, ease: "easeOut" }}
              className="glass rounded-4xl py-20 text-center"
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200, damping: 15 }}
                className="bg-olive mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full"
              >
                <Check className="h-8 w-8 text-foreground/70" />
              </motion.div>
              <motion.h3
                ref={successRef}
                tabIndex={-1}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.35, duration: 0.4 }}
                className="mb-2 text-xl font-semibold outline-none"
              >
                {t("form.successTitle")}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.45, duration: 0.4 }}
                className="text-muted-foreground"
              >
                {t("form.success")}
              </motion.p>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit(onSubmit)}
              noValidate
              className="glass space-y-6 rounded-4xl p-6 sm:p-8"
            >
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
                {...register("website")}
              />
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-muted-foreground text-sm">
                    {t("form.name")} <span aria-hidden="true" className="text-muted-foreground">*</span>
                  </Label>
                  <Input
                    id="name"
                    aria-required="true"
                    aria-invalid={errors.name ? true : undefined}
                    aria-describedby={errors.name ? "name-error" : undefined}
                    {...register("name")}
                    placeholder={t("form.namePlaceholder")}
                    className={`${inputBase} ${errors.name ? "border-destructive/60" : "border-border"}`}
                  />
                  <FieldError id="name-error" message={errors.name && t("form.errors.nameRequired")} />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-muted-foreground text-sm">
                    {t("form.email")} <span aria-hidden="true" className="text-muted-foreground">*</span>
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    aria-required="true"
                    aria-invalid={errors.email ? true : undefined}
                    aria-describedby={errors.email ? "email-error" : undefined}
                    {...register("email")}
                    placeholder={t("form.emailPlaceholder")}
                    className={`${inputBase} ${errors.email ? "border-destructive/60" : "border-border"}`}
                  />
                  <FieldError id="email-error" message={errors.email && t("form.errors.emailRequired")} />
                </div>
              </div>

              <div className="grid gap-6 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-muted-foreground text-sm">
                    {t("form.phone")}
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    {...register("phone")}
                    placeholder={t("form.phonePlaceholder")}
                    className={`${inputBase} border-border`}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="business" className="text-muted-foreground text-sm">
                    {t("form.business")}
                  </Label>
                  <Input
                    id="business"
                    {...register("business")}
                    placeholder={t("form.businessPlaceholder")}
                    className={`${inputBase} border-border`}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="interest" className="text-muted-foreground text-sm">
                  {t("form.interest")}
                </Label>
                <select
                  id="interest"
                  {...register("interest")}
                  className="flex h-11 w-full rounded-2xl border border-border bg-background/70 px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:border-brand/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-all duration-200"
                >
                  <option value="" className="bg-background text-muted-foreground">
                    {t("form.interestPlaceholder")}
                  </option>
                  {serviceKeys.map((key) => (
                    <option key={key} value={key} className="bg-background">
                      {tServices(`items.${key}.title`)}
                    </option>
                  ))}
                  <option value="unsure" className="bg-background">
                    {t("form.interestUnsure")}
                  </option>
                </select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="message" className="text-muted-foreground text-sm">
                  {t("form.message")}
                </Label>
                <Textarea
                  id="message"
                  {...register("message")}
                  rows={4}
                  placeholder={t("form.messagePlaceholder")}
                  className={`${inputBase} h-auto min-h-28 border-border`}
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="group/roll h-12 w-full rounded-full bg-foreground text-base text-background hover:bg-foreground/90 disabled:opacity-50"
              >
                <Send className="mr-2 h-4 w-4 transition-transform duration-500 group-hover/roll:translate-x-1 group-hover/roll:-translate-y-0.5" />
                <RollText>{isSubmitting ? "..." : t("form.submit")}</RollText>
              </Button>
              <p role="alert" className="text-destructive text-center text-sm empty:hidden">
                {submitError ? t("form.errors.submit") : null}
              </p>
            </form>
          )}
        </motion.div>
        </div>
      </div>
    </section>
  );
}
