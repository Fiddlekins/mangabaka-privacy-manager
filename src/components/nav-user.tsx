import {Avatar, AvatarFallback} from "@/components/ui/avatar.tsx";
import {SidebarMenu, SidebarMenuButton, SidebarMenuItem,} from "@/components/ui/sidebar"
import {mbData$} from "@/state/mbData.ts";
import {useValue} from "@legendapp/state/react";
import {CopyIcon, LogOutIcon,} from "lucide-react"
import * as React from "react";
import {useAuth} from "react-oidc-context";

function extractCaps(input: string) {
  return input.match(/[A-Z]/g)?.slice(0, 2).join('');
}

export function NavUser() {
  const auth = useAuth();
  const profile = useValue(mbData$.userProfile);
  const displayName = profile?.nickname ?? profile?.preferred_username ?? 'Anon Baka';
  const avatarFallback = extractCaps(displayName) || 'ばか';
  const mbId = profile?.id || '';

  return (
    <SidebarMenu className="flex flex-col gap-1">
      <SidebarMenuItem>
        <SidebarMenuButton
          size="lg"
          className="group/user active:bg-sidebar-accent/0"
          onClick={() => {
            navigator.clipboard.writeText(mbId).catch(console.error);
          }}
        >
          <Avatar className="h-8 w-8 rounded-lg">
            {/*MangaBaka doesn't have avatars*/}
            {/*<AvatarImage src={profile.avatar} alt={displayName}/>*/}
            <AvatarFallback className="rounded-lg bg-secondary-foreground/10">{avatarFallback}</AvatarFallback>
          </Avatar>
          <div className="grid flex-1 text-left text-sm leading-tight">
            <span className="flex justify-between align-middle">
            <span className="truncate font-medium">{displayName}</span>
              <CopyIcon className="hidden group-hover/user:block size-3"/>
            </span>
            <span className="truncate text-xs group-hover/user:underline">{mbId}</span>
          </div>
        </SidebarMenuButton>
      </SidebarMenuItem>
      <SidebarMenuItem>
        <SidebarMenuButton
          className="bg-destructive/20 hover:bg-destructive/30 active:bg-destructive/20 text-sidebar-accent-foreground"
          onClick={() => void auth.removeUser()}
        >
          <LogOutIcon/>
          <span>Logout</span>
        </SidebarMenuButton>
      </SidebarMenuItem>
    </SidebarMenu>
  )
}
