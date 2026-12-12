import {AppSidebar} from "@/components/app-sidebar.tsx";
import {LoadingLibrary} from "@/components/layouts/LoadingLibrary.tsx";
import {Exceptions} from "@/components/layouts/panes/Exceptions/Exceptions.tsx";
import {ExceptionsHeader} from "@/components/layouts/panes/Exceptions/ExceptionsHeader.tsx";
import {GetStarted} from "@/components/layouts/panes/GetStarted/GetStarted.tsx";
import {GetStartedHeader} from "@/components/layouts/panes/GetStarted/GetStartedHeader.tsx";
import {MyLibrary} from "@/components/layouts/panes/MyLibrary/MyLibrary.tsx";
import {MyLibraryHeader} from "@/components/layouts/panes/MyLibrary/MyLibraryHeader.tsx";
import {PendingChanges} from "@/components/layouts/panes/PendingChanges/PendingChanges.tsx";
import {PendingChangesHeader} from "@/components/layouts/panes/PendingChanges/PendingChangesHeader.tsx";
import {Preview} from "@/components/layouts/panes/Preview/Preview.tsx";
import {PreviewHeader} from "@/components/layouts/panes/Preview/PreviewHeader.tsx";
import {Rules} from "@/components/layouts/panes/Rules/Rules.tsx";
import {RulesHeader} from "@/components/layouts/panes/Rules/RulesHeader.tsx";
import {Separator} from "@/components/ui/separator.tsx";
import {SidebarInset, SidebarProvider, SidebarTrigger} from "@/components/ui/sidebar.tsx";
import {app$} from "@/state/app.ts";
import {loadLibrary, mbData$} from "@/state/mbData.ts";
import {Switch, useValue} from "@legendapp/state/react";
import {useEffect} from "react";

export function Authenticated() {
  const isLibraryLoaded = useValue(mbData$.loadProgress.state) === 'complete';
  const activePane = useValue(app$.activePane);

  useEffect(() => {
    loadLibrary().then(() => {
      console.log(mbData$.peek())
    }).catch(console.error);
  }, []);

  if (!isLibraryLoaded) {
    return (
      <LoadingLibrary/>
    );
  }

  return (
    <div>
      <SidebarProvider>
        <AppSidebar/>
        <SidebarInset className="h-dvh">
          <header
            className="z-10 flex h-16 shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12 border-b"
          >
            <div className="w-full flex items-center gap-2 px-4">
              <SidebarTrigger className="-ml-1"/>
              <Separator
                orientation="vertical"
                className="mr-2 data-[orientation=vertical]:h-4"
              />
              <Switch value={activePane}>
                {{
                  'get-started': () => <GetStartedHeader/>,
                  'my-library': () => <MyLibraryHeader/>,
                  'rules': () => <RulesHeader/>,
                  'exceptions': () => <ExceptionsHeader/>,
                  'preview': () => <PreviewHeader/>,
                  'pending-changes': () => <PendingChangesHeader/>,
                  default: () => <div>Error: unexpected app state</div>,
                }}
              </Switch>
              {/*<Breadcrumb>*/}
              {/*  <BreadcrumbList>*/}
              {/*    <BreadcrumbItem className="hidden md:block">*/}
              {/*      <BreadcrumbLink href="#">*/}
              {/*        Build Your Application*/}
              {/*      </BreadcrumbLink>*/}
              {/*    </BreadcrumbItem>*/}
              {/*    <BreadcrumbSeparator className="hidden md:block"/>*/}
              {/*    <BreadcrumbItem>*/}
              {/*      <BreadcrumbPage>Data Fetching</BreadcrumbPage>*/}
              {/*    </BreadcrumbItem>*/}
              {/*  </BreadcrumbList>*/}
              {/*</Breadcrumb>*/}
            </div>
          </header>
          <Switch value={activePane}>
            {{
              'get-started': () => <GetStarted/>,
              'my-library': () => <MyLibrary/>,
              'rules': () => <Rules/>,
              'exceptions': () => <Exceptions/>,
              'preview': () => <Preview/>,
              'pending-changes': () => <PendingChanges/>,
              default: () => <div>Error: unexpected app state</div>,
            }}
          </Switch>
        </SidebarInset>
      </SidebarProvider>
    </div>
  );
}
