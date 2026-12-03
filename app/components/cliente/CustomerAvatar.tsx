"use client";

import { useEffect, useState } from "react";
import { getCookie } from "@/app/lib/api";

/** Iniciales del usuario (cookie `user_name` que guarda el login). */
export default function CustomerAvatar() {
  const [name, setName] = useState("");
  useEffect(() => setName(getCookie("user_name")), []);
  if (!name) return null;
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  return (
    <span
      title={name}
      className="flex size-10 shrink-0 items-center justify-center rounded-full border border-base-content/10 bg-base-200 font-extrabold text-[13px] text-primary"
    >
      {initials}
    </span>
  );
}
