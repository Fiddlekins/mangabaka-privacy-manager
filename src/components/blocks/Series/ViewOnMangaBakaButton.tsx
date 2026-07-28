import {MangaBakaButton} from "@/components/blocks/MangaBakaButton.tsx";
import {cn} from "@/lib/utils.ts";
import * as React from "react";

export function ViewOnMangaBakaButton(
  {
    seriesId,
    size = 'lg',
    className,
  }: {
    seriesId: number;
    size?: 'sm' | 'lg';
    className?: string;
  },
) {
  return (
    <MangaBakaButton
      href={`https://mangabaka.org/${seriesId}`}
      label={size === 'lg' ? 'View on MangaBaka' : 'View'}
      className={cn('shrink ml-auto', className)}
    />
  );
}
