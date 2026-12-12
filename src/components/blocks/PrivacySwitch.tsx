import {Button} from "@/components/ui/button.tsx";
import {Switch} from "@/components/ui/switch.tsx";
import {cn} from "@/lib/utils.ts";
import {EyeIcon, HatGlassesIcon} from "lucide-react";
import * as React from "react";

export function PrivacySwitch(
  {
    isPrivate,
    onClick,
    className,
  }: {
    isPrivate: boolean;
    onClick: () => void;
  } & Pick<React.ComponentProps<"div">, 'className'>,
) {
  return (
    <Button
      asChild
      size="sm"
      variant="outline"
      className={cn(["w-30 justify-start select-none", className])}
      onClick={onClick}
    >
      <div
        role="button"
      >
        {isPrivate ? <HatGlassesIcon/> : <EyeIcon/>}
        <Switch size={'sm'} checked={isPrivate}/>
        {isPrivate ? 'Private' : 'Public'}
      </div>
    </Button>
  );
}
