"use client"

import {MangaBakaLucideIcon} from "@/assets/mangabaka-lucide-icon.tsx";
import {SidebarFooterContent} from "@/components/blocks/SidebarFooterContent/sidebar-footer-content.tsx";
import {NavMain, type NavMainItem} from "@/components/nav-main"
import {NavUser} from "@/components/nav-user"
import {SidebarHeaderContent} from "@/components/sidebar-header-content.tsx"
import {Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarRail,} from "@/components/ui/sidebar"
import {Compass, EyeIcon, FileCog, LibraryBigIcon, ListXIcon, RefreshCwIcon} from "lucide-react"
import * as React from "react"

const navMain: NavMainItem[][] = [
  [
    {
      id: 'get-started',
      title: "Get Started",
      icon: Compass,
    },
  ],
  [
    {
      id: 'my-library',
      title: "My Library",
      icon: LibraryBigIcon,
    },
  ],
  [
    {
      id: 'rules',
      title: "Rules",
      icon: FileCog,
    },
    {
      id: 'exceptions',
      title: "Exceptions",
      icon: ListXIcon,
    },
  ],
  [
    {
      id: 'preview',
      title: "Preview",
      icon: EyeIcon,
    },
    {
      id: 'pending-changes',
      title: "Pending Changes",
      icon: RefreshCwIcon,
    },
  ],
  [
    {
      id: 'mangabaka',
      title: "MangaBaka",
      icon: MangaBakaLucideIcon,
      isDefaultOpen: true,
      items: [
        {
          title: 'My Library',
          url: 'https://mangabaka.org/my/library',
          noReferrer: false,
        },
        {
          title: 'Public Profile',
          url: '',
          noReferrer: false,
        },
      ]
    },
  ],
];

export function AppSidebar({...props}: React.ComponentProps<typeof Sidebar>) {
  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarHeaderContent/>
      </SidebarHeader>
      <SidebarContent>
        <NavMain navGroups={navMain}/>
      </SidebarContent>
      <SidebarFooter>
        <NavUser/>
      </SidebarFooter>
      <SidebarFooterContent/>
      <SidebarRail/>
    </Sidebar>
  )
}
