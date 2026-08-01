import {SidebarFooterButton} from "@/components/blocks/SidebarFooterContent/SidebarFooterButton.tsx";
import {Button} from "@/components/ui/button.tsx";
import {DropdownMenuContent, DropdownMenuGroup, DropdownMenuLabel} from "@/components/ui/dropdown-menu.tsx";
import {app$} from "@/state/app.ts";
import {settings$} from "@/state/settings.ts";
import {Memo, useValue} from "@legendapp/state/react";
import {type LucideIcon, MonitorIcon, MoonIcon, SunIcon} from "lucide-react";
import * as React from "react";

function ThemeMenuItem(
  {
    id,
    content,
  }: {
    id: string;
    content: {
      label: string;
      icon?: LucideIcon;
      iconClassname?: string;
    };
  }
) {
  const isSelected = useValue(settings$.themeId) === id;
  return (
    <Button
      variant="ghost"
      size={null}
      className={
        `focus-visible:ring-ring flex flex-1 flex-col items-center gap-1 rounded-md px-2 py-2 border font-normal text-xs transition-colors focus-visible:ring-1 focus-visible:outline-none ${isSelected ? 'text-foreground border-primary bg-primary/10' : 'text-muted-foreground border-transparent'}`
      }
      onClick={() => {
        settings$.themeId.set(id)
      }}
    >
      {content.icon && <content.icon className={content.iconClassname}/>}
      {content.label}
    </Button>
  )
}

const menuConfig = [
  {
    id: 'light',
    content: {
      label: 'Light',
      icon: SunIcon,
      iconClassname: ""
    },
  },
  {
    id: 'dark',
    content: {
      label: 'Dark',
      icon: MoonIcon,
      iconClassname: ""
    },
  },
  {
    id: 'system',
    content: {
      label: 'System',
      icon: MonitorIcon,
      iconClassname: ""
    },
  },
];

function ThemeMenu() {
  return (
    <DropdownMenuContent className="w-64">
      <DropdownMenuGroup>
        <DropdownMenuLabel>Theme</DropdownMenuLabel>
        <div className="flex gap-1">
          {menuConfig.map(config => {
            return (
              <ThemeMenuItem key={config.id} id={config.id} content={config.content}/>
            );
          })}
        </div>
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
}

export function ThemeButton() {
  return (
    <SidebarFooterButton
      asChild={true}
      dropdownMenuContentProps={{
        children: (<ThemeMenu/>)
      }}
    >
      <Memo>
        {() => {
          const themeId = app$.themeId.get();
          if (themeId === 'light') {
            return (<SunIcon/>);
          } else {
            return (<MoonIcon/>);
          }
        }}
      </Memo>
    </SidebarFooterButton>
  );
}
