import {Collapsible, CollapsibleContent, CollapsibleTrigger,} from "@/components/ui/collapsible"
import {Separator} from "@/components/ui/separator.tsx";
import {
  SidebarContent,
  SidebarGroup,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
} from "@/components/ui/sidebar"
import {app$, type PaneId} from "@/state/app.ts";
import {useValue} from "@legendapp/state/react";
import {ChevronRight, ExternalLinkIcon, type LucideIcon} from "lucide-react"
import * as React from "react";
import {Fragment} from "react";

export interface NavMainItem {
  id: PaneId;
  title: string;
  icon?: LucideIcon;
  isDefaultOpen?: boolean;
  items?: {
    title: string;
    url?: string;
    noReferrer?: boolean;
  }[];
}

interface NavMainProps {
  navGroups: NavMainItem[][];
}

export function NavMain(
  {
    navGroups,
  }: NavMainProps
) {
  const activePane = useValue(app$.activePane);

  return (
    <SidebarGroup>
      {/*<SidebarGroupLabel>Platform</SidebarGroupLabel>*/}
      <SidebarMenu>
        {navGroups.map((navGroup, groupIndex) => {
          return (
            <Fragment key={groupIndex}>
              {groupIndex > 0 && (<Separator/>)}
              {navGroup.map((item) => {
                return (
                  <Fragment key={item.title}>
                    {item.items ? (
                      <Collapsible
                        asChild
                        defaultOpen={item.isDefaultOpen}
                        className="group/collapsible"
                      >
                        <SidebarMenuItem>
                          <CollapsibleTrigger asChild>
                            <SidebarMenuButton
                              hovercardProps={{
                                children: (
                                  <SidebarContent>
                                    <SidebarGroup className="p-1">
                                      <SidebarMenu>
                                        {item.items?.map((subItem) => (
                                          <SidebarMenuSubItem key={subItem.title}>
                                            {
                                              subItem.url ? (
                                                <>
                                                  <SidebarMenuSubButton asChild>
                                                    <a
                                                      href={subItem.url}
                                                      target="_blank"
                                                      rel={`noopener${subItem.noReferrer === false ? '' : ' noreferrer'}`}
                                                      className="flex justify-between"
                                                    >
                                                      <span>{subItem.title}</span>
                                                      <ExternalLinkIcon/>
                                                    </a>
                                                  </SidebarMenuSubButton>
                                                </>
                                              ) : (
                                                <SidebarMenuSubButton asChild>
                                                  <span>{subItem.title}</span>
                                                </SidebarMenuSubButton>
                                              )
                                            }
                                          </SidebarMenuSubItem>
                                        ))}
                                      </SidebarMenu>
                                    </SidebarGroup>
                                  </SidebarContent>
                                )
                              }}
                            >
                              {item.icon && <item.icon/>}
                              <span>{item.title}</span>
                              <ChevronRight
                                className="ml-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90"/>
                            </SidebarMenuButton>
                          </CollapsibleTrigger>
                          <CollapsibleContent>
                            <SidebarMenuSub>
                              {item.items?.map((subItem) => (
                                <SidebarMenuSubItem key={subItem.title}>
                                  {
                                    subItem.url ? (
                                      <>
                                        <SidebarMenuSubButton asChild>
                                          <a
                                            href={subItem.url}
                                            target="_blank"
                                            rel={`noopener${subItem.noReferrer === false ? '' : ' noreferrer'}`}
                                            className="flex justify-between"
                                          >
                                            <span>{subItem.title}</span>
                                            <ExternalLinkIcon/>
                                          </a>
                                        </SidebarMenuSubButton>
                                      </>
                                    ) : (
                                      <SidebarMenuSubButton asChild>
                                        <span>{subItem.title}</span>
                                      </SidebarMenuSubButton>
                                    )
                                  }
                                </SidebarMenuSubItem>
                              ))}
                            </SidebarMenuSub>
                          </CollapsibleContent>
                        </SidebarMenuItem>
                      </Collapsible>
                    ) : (
                      <SidebarMenuButton
                        isActive={item.id === activePane}
                        tooltip={item.title}
                        onClick={() => {
                          app$.activePane.set(item.id);
                        }}
                      >
                        {item.icon && <item.icon/>}
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    )}
                  </Fragment>
                );
              })}
            </Fragment>
          )
        })}
      </SidebarMenu>
    </SidebarGroup>
  )
}
