"use client";

import { useSyncExternalStore } from "react";

const SCRIPT = `try{if(localStorage.getItem("wp-night")==="1")document.documentElement.dataset.night=""}catch(e){}`;
const subscribe = () => () => {};

/**
 * Applies a saved night-print choice before first paint, so there is no flash
 * of the day print. The tag only exists in server HTML: React warns (rightly)
 * about inline scripts it creates on the client, since those never run, and a
 * language switch re-renders the layout on the client. By then the attribute
 * is already on <html>, so nothing is needed.
 */
export function NightScript() {
  const fromServer = useSyncExternalStore(
    subscribe,
    () => false,
    () => true,
  );
  return fromServer ? (
    <script dangerouslySetInnerHTML={{ __html: SCRIPT }} />
  ) : null;
}
