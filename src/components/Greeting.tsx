"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

/*
 * Time of day greeting with the signed in user name, taken from
 * the account email. Falls back to a plain greeting while the
 * session loads or when no name can be read.
 */
function greetingForHour(hour: number): string {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function nameFromEmail(email: string): string {
  const prefix = email.split("@")[0] ?? "";
  const first = prefix.split(/[._]/)[0] ?? "";
  const letters = first.replace(/[^a-zA-Z]/g, "");
  if (!letters) return "";
  return letters.charAt(0).toUpperCase() + letters.slice(1).toLowerCase();
}

export default function Greeting() {
  const [text, setText] = useState("Good morning");

  useEffect(() => {
    const hour = Number(
      new Intl.DateTimeFormat("en-GB", {
        hour: "numeric",
        hour12: false,
        timeZone: "Asia/Karachi",
      }).format(new Date())
    );
    const base = greetingForHour(hour);
    setText(base);

    const supabase = createClient();
    if (!supabase) return;
    let mounted = true;
    supabase.auth.getUser().then(({ data }) => {
      if (!mounted || !data.user?.email) return;
      const name = nameFromEmail(data.user.email);
      if (name) setText(`${base}, ${name}`);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return <>{text}</>;
}
