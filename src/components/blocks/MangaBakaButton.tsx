import {MangaBakaLucideIcon} from "@/assets/mangabaka-lucide-icon.tsx";
import {Button} from "@/components/ui/button.tsx";
import {cn} from "@/lib/utils.ts";
import {ExternalLinkIcon} from "lucide-react";
import * as React from "react";

export function MangaBakaButton(
  {
    href,
    label,
    className,
  }: {
    href: string;
    label: string;
    className?: string;
  },
) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener"
      className={cn('min-w-8', className)}
    >
      <Button variant="secondary" size="sm" className="w-full hover:underline gap-0 min-w-4">
        {/* The structure is a bit obtuse because the intended behaviour is for the label and MB icon to collapse first
            and leave the external icon as the only non-collapsing element */}
        <div
          className="min-w-0 inline-flex shrink items-center justify-center gap-2 overflow-hidden"
        >
          <MangaBakaLucideIcon/>
          <span className="shrink min-w-0 line-clamp-1 truncate">{label}</span>
          {/* Empty div adds the gap between this shrinking div and the external link icon */}
          <div/>
        </div>
        <ExternalLinkIcon/>
      </Button>
    </a>
  );
}
