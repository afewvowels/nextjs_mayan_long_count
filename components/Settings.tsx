"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { setStill } from "@/lib/squiggle";

type Settings = { labels: boolean; squiggle: boolean; chalk: boolean; hours24: boolean };

const DEFAULTS: Settings = { labels: true, squiggle: true, chalk: false, hours24: false };
const KEY = "mayan-long-count";

const Context = createContext<{ settings: Settings; toggle: (key: keyof Settings) => void }>({
  settings: DEFAULTS,
  toggle: () => {},
});

export const useSettings = () => useContext(Context);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState(DEFAULTS);

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    } catch {}
    setSettings({ ...DEFAULTS, squiggle: !calm, ...saved });
  }, []);

  useEffect(() => {
    setStill(!settings.squiggle);
    document.documentElement.dataset.theme = settings.chalk ? "chalk" : "paper";
  }, [settings]);

  const toggle = (key: keyof Settings) => {
    const next = { ...settings, [key]: !settings[key] };
    setSettings(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {}
  };

  return <Context value={{ settings, toggle }}>{children}</Context>;
}

export function Toggle({ name, children }: { name: keyof Settings; children: ReactNode }) {
  const { settings, toggle } = useSettings();
  return (
    <button type="button" className="toggle" aria-pressed={settings[name]} onClick={() => toggle(name)}>
      {children}
    </button>
  );
}
