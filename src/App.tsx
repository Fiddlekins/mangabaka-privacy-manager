import "./index.css";
import {Authenticated} from "@/components/layouts/Authenticated.tsx";
import {LoadingAuthentication} from "@/components/layouts/LoadingAuthentication.tsx";
import {Unauthenticated} from "@/components/layouts/Unauthenticated/Unauthenticated.tsx";
import {MbApiManager} from "@/MbApi.ts";
import {useEffect} from "react";
import {useAuth} from "react-oidc-context";

export function App() {
  const auth = useAuth();
  useEffect(() => {
    MbApiManager.setAuth(auth);
  }, [auth]);

  if (auth.isAuthenticated && MbApiManager.hasAuth()) {
    return (
      <Authenticated/>
    );
  } else {
    if (auth.isLoading) {
      return (
        <LoadingAuthentication/>
      );
    }
    return (
      <Unauthenticated/>
    );
  }
}
