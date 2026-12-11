"use client";

import { useSyncExternalStore, useState } from "react";
import { Intro } from "./Intro";

/** O script do <head> marca html[data-intro="play"] quando a entrada deve tocar (primeira visita da sessão). */
const shouldPlay = () => document.documentElement.getAttribute("data-intro") === "play";
const noop = () => () => {};

export function IntroGate() {
  const play = useSyncExternalStore(noop, shouldPlay, () => false);
  const [done, setDone] = useState(false);
  if (!play || done) return null;
  return (
    <Intro
      onDone={() => {
        document.documentElement.removeAttribute("data-intro");
        setDone(true);
      }}
    />
  );
}
