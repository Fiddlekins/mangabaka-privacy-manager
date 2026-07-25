import {Button} from "@/components/ui/button.tsx";
import {DropdownMenu, DropdownMenuContent, DropdownMenuTrigger} from "@/components/ui/dropdown-menu.tsx";
import {Slot} from "radix-ui";
import * as React from "react";

export function SidebarFooterButton(
  {
    asChild = false,
    isActive = false,
    dropdownMenuContentProps,
    className,
    ...props
  }: React.ComponentProps<"button"> & {
    asChild?: boolean
    isActive?: boolean
    dropdownMenuContentProps: React.ComponentProps<typeof DropdownMenuContent>
  }
) {
  const Comp = asChild ? Slot.Root : "button"

  const button = (
    <Comp
      data-slot="sidebar-footer-button"
      data-sidebar="footer-button"
      data-active={isActive}
      className={className}
      // className={cn(sidebarMenuButtonVariants({variant, size}), className)}
      {...props}
    />
  )
  return (
    // Modal seemed to improve performance of opening the menu on a screen with lots of content
    <DropdownMenu modal={true}>
      <DropdownMenuTrigger asChild>
        <Button size="icon" variant="outline">
          {button}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        className="w-40"
        side="top"
        align="center"
        {...dropdownMenuContentProps}
      />
    </DropdownMenu>
  );
}
