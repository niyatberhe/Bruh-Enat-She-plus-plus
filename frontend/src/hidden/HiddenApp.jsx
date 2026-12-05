// OWNER: Person 3. Navigation inside the hidden app. Screens: home | story | ask.
import { useEffect, useState } from "react";
import Home from "./Home.jsx";
import Story from "./Story.jsx";
import Chat from "./Chat.jsx";
import QuickExitButton from "../safety/QuickExitButton.jsx";
import { onWipe } from "../safety/bus.js";

export default function HiddenApp() {
  const [screen, setScreen] = useState({ name: "home" });
  useEffect(() => onWipe(() => setScreen({ name: "home" })), []);
  const go = (name, extra = {}) => setScreen({ name, ...extra });

  return (
    <div className="hidden-app">
      <QuickExitButton />
      {screen.name === "home" && <Home go={go} />}
      {screen.name === "story" && <Story storyId={screen.storyId} go={go} />}
      {screen.name === "ask" && <Chat go={go} />}
    </div>
  );
}
