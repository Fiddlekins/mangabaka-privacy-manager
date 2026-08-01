import {ContentRatingButton} from "@/components/blocks/SidebarFooterContent/ContentRatingButton.tsx";
import {ThemeButton} from "@/components/blocks/SidebarFooterContent/ThemeButton.tsx";
import {useSidebar} from "@/components/ui/sidebar.tsx";
import * as React from "react";

export function SidebarFooterContent() {
  const {state} = useSidebar();
  return (
    <div
      className={`flex ${state === "collapsed" ? 'flex-col items-center' : 'flex-row'} gap-2 justify-center border-t py-2`}
    >
      <ContentRatingButton/>
      <ThemeButton/>
    </div>
  );
}
