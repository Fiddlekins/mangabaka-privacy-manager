import {env} from "@/env.ts";
import type {User} from "oidc-client-ts";
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {AuthProvider, type AuthProviderProps} from "react-oidc-context";
import {App} from "./App";

const scopes_supported = ["library.read", "library.write", "mod", "openid", "profile", "offline_access"];
const scopesRequired = [
  "openid",
  "offline_access",
  "library.read",
  "library.write",
];

const oidcConfig: AuthProviderProps = {
  authority: "https://mangabaka.org/",
  client_id: env.OAUTH_CLIENT_ID,
  redirect_uri: env.APP_HOST,
  scope: scopesRequired.join(' '),
  automaticSilentRenew: true,
  onSigninCallback: (_user: User | void): void => {
    window.history.replaceState({}, '', window.location.pathname);
  },
};

const elem = document.getElementById("root")!;
const app = (
  <StrictMode>
    <AuthProvider {...oidcConfig}>
      <App/>
    </AuthProvider>
  </StrictMode>
);

// https://bun.com/docs/bundler/hot-reloading#import-meta-hot-data
(import.meta.hot.data.root ??= createRoot(elem)).render(app);
