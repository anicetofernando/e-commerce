"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { useT } from "@/components/i18n";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/utils";

/** Password field with a button to see what is being typed. */
export function PasswordInput({ className, ...props }: Omit<React.ComponentProps<"input">, "type">) {
  const tr = useT();
  const [shown, setShown] = useState(false);
  const label = tr(shown ? "Esconder palavra-passe" : "Mostrar palavra-passe");
  const Icon = shown ? EyeOff : Eye;
  return (
    <div className="relative">
      {/* Edge draws its own eye: hidden, so that there is only one. */}
      <Input {...props} type={shown ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false} className={cn("pr-12 [&::-ms-reveal]:hidden", className)} />
      <button
        type="button"
        onClick={() => setShown((s) => !s)}
        aria-label={label}
        title={label}
        className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-md text-ink-500 hover:text-ink-900"
      >
        <Icon size={19} aria-hidden="true" />
      </button>
    </div>
  );
}
