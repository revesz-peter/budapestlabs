"use client";

import * as React from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useTranslations } from "next-intl";

import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = React.ComponentProps<typeof Button>;

const noopSubscribe = () => () => {};

/**
 * Tailark theme toggle — instant light/dark switch via next-themes.
 * @see https://github.com/tailark/blocks/blob/main/apps/www/components/theme-toggle.tsx
 */
export function ThemeToggle({ className, ...props }: Props) {
  const t = useTranslations("nav");
  // false on the server and during hydration, true afterwards (avoids a theme icon mismatch)
  const mounted = React.useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false
  );
  const { theme, setTheme } = useTheme();

  const toggleTheme = React.useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [theme, setTheme]);

  if (!mounted) {
    return (
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className={cn("text-muted-foreground", className)}
        aria-label={t("toggleTheme")}
        {...props}
      >
        <Moon className="size-4" />
      </Button>
    );
  }

  return (
    <Button
      type="button"
      onClick={toggleTheme}
      variant="ghost"
      size="icon"
      className={cn("text-muted-foreground hover:text-foreground", className)}
      aria-label={t("toggleTheme")}
      {...props}
    >
      {theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
    </Button>
  );
}
