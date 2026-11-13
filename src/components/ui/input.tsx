import * as React from "react";
import { cn } from "@/lib/utils";

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return <input type={type} data-slot="input" className={cn("file:text-foreground placeholder:text-neutral-400 selection:bg-primary selection:text-primary-foreground border-input flex h-11 w-full min-w-0 rounded-lg border bg-white px-3 py-2 text-sm shadow-sm outline-none transition-[color,box-shadow] focus-visible:border-ring focus-visible:ring-2 focus-visible:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-50", className)} {...props} />;
}
export { Input };
