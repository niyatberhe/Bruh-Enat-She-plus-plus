// SHARED: do not edit (set up once). Every feature plugs in through its own file.
//   calendar  -> calendar/Converter.jsx      (Person 1)
//   hidden    -> hidden/HiddenApp.jsx        (Person 3)
//   lock/exit -> safety/*                    (Person 1)
import { useEffect, useState } from "react";
import Converter from "./calendar/Converter.jsx";
import HiddenApp from "./hidden/HiddenApp.jsx";
import { onWipe, wipe } from "./safety/bus.js";
import { startAutoLock } from "./safety/autoLock.js";

export default function App() {
  const [mode, setMode] = useState("calendar");
  useEffect(() => onWipe(() => setMode("calendar")), []);
  useEffect(() => startAutoLock(), []);
  useEffect(() => {
    const handlePopState = () => wipe();
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);
  return mode === "calendar" ? <Converter onUnlock={() => setMode("hidden")} /> : <HiddenApp />;
}
