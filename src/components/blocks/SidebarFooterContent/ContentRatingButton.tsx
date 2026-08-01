import {SidebarFooterButton} from "@/components/blocks/SidebarFooterContent/SidebarFooterButton.tsx";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu.tsx";
import {app$} from "@/state/app.ts";
import type {ContentRating} from "@/state/mbData.ts";
import {settings$} from "@/state/settings.ts";
import type {ObservableBoolean} from "@legendapp/state";
import {Memo, useValue} from "@legendapp/state/react";
import {BananaIcon, ChurchIcon, type LucideIcon} from "lucide-react";
import * as React from "react";

function ContentRatingMenuItem(
  {
    setting$,
    content,
  }: {
    setting$: ObservableBoolean<boolean>;
    content: {
      label: string;
      icon?: LucideIcon;
      iconClassname?: string;
    };
  }
) {
  const setting = useValue(setting$);
  return (
    <DropdownMenuCheckboxItem
      checked={setting}
      onCheckedChange={(checked) => setting$.set(checked)}
      onSelect={(event) => event.preventDefault()}
    >
      {content.icon && <content.icon className={content.iconClassname}/>}
      {content.label}
    </DropdownMenuCheckboxItem>
  );
}

const menuConfig = [
  {
    setting$: settings$.displayContentRating.safe,
    content: {
      label: 'Safe',
      icon: ChurchIcon,
      iconClassname: "text-green-300"
    },
  },
  {
    setting$: settings$.displayContentRating.suggestive,
    content: {
      label: 'Suggestive',
      icon: BananaIcon,
      iconClassname: "text-rose-200"
    },
  },
  {
    setting$: settings$.displayContentRating.erotica,
    content: {
      label: 'Erotica',
      icon: BananaIcon,
      iconClassname: "text-rose-400"
    },
  },
  {
    setting$: settings$.displayContentRating.pornographic,
    content: {
      label: 'Pornographic',
      icon: BananaIcon,
      iconClassname: "text-rose-600"
    },
  },
];

function ContentRatingMenu() {
  return (
    <DropdownMenuContent>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Content Rating</DropdownMenuLabel>
        {menuConfig.map(config => {
          return (
            <ContentRatingMenuItem key={config.content.label} setting$={config.setting$} content={config.content}/>
          );
        })}
      </DropdownMenuGroup>
    </DropdownMenuContent>
  );
}

const contentRatingToClassName: Record<ContentRating, string> = {
  safe: "",
  suggestive: "text-rose-200",
  erotica: "text-rose-400",
  pornographic: "text-rose-600",
};

export function ContentRatingButton() {
  return (
    <SidebarFooterButton
      asChild={true}
      dropdownMenuContentProps={{
        children: (<ContentRatingMenu/>)
      }}
    >
      <Memo>{() => <BananaIcon className={contentRatingToClassName[app$.maxEnabledContentRating.get()]}/>}</Memo>
    </SidebarFooterButton>
  );
}
