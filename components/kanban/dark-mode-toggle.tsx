"use client";

import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";

function getInitialDark() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem("theme") === "dark";
}

export function DarkModeToggle() {
  const [isDark, setIsDark] = useState(getInitialDark);

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDark]);

  function handleToggle(checked: boolean) {
    setIsDark(checked);
    localStorage.setItem("theme", checked ? "dark" : "light");
  }

  return (
    <label className="flex items-center gap-2">
      <Switch
        checked={isDark}
        onCheckedChange={handleToggle}
        aria-label="다크 모드"
      />
      <span className="text-sm">다크 모드</span>
    </label>
  );
}
