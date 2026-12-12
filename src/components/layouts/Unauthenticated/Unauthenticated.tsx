import {BananaDisplay} from "@/components/layouts/Unauthenticated/BananaDisplay.tsx";
import {Button} from "@/components/ui/button.tsx";
import {Card, CardDescription, CardFooter, CardHeader, CardTitle} from "@/components/ui/card.tsx";
import {LogInIcon} from "lucide-react";
import {useAuth} from "react-oidc-context";

export function Unauthenticated() {
  const auth = useAuth();

  return (
    <div className="flex min-h-svh w-full items-center justify-center p-6 md:p-10">
      <div className="w-full max-w-sm">
        <Card className="pt-0 overflow-hidden">
          <BananaDisplay/>
          <CardHeader>
            <CardTitle>MangaBaka Privacy Manager</CardTitle>
            <CardDescription>
              Unofficial tool for making your public library safe to show off
            </CardDescription>
          </CardHeader>
          <CardFooter>
            <Button className="w-full flex justify-between" onClick={() => void auth.signinRedirect()}>
              <LogInIcon/>
              Login with MangaBaka
              <span className="size-4"/>
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
