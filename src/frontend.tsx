import type {User} from "oidc-client-ts";
import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {AuthProvider, type AuthProviderProps} from "react-oidc-context";
import {App} from "./App";

// if (typeof window !== 'undefined') {
//   const ignoreResizeObserverErrors = (e:any) => {
//     if (
//       e?.message?.includes('ResizeObserver') ||
//       e?.reason?.message?.includes('ResizeObserver')
//     ) {
//       e.stopImmediatePropagation();
//       e.preventDefault();
//     }
//   };
//
//   window.addEventListener('error', ignoreResizeObserverErrors);
//   window.addEventListener('unhandledrejection', ignoreResizeObserverErrors);
// }

// if (typeof window !== 'undefined') {
//   const NativeResizeObserver = window.ResizeObserver;
//
//   window.ResizeObserver = class WrappedResizeObserver extends NativeResizeObserver {
//     constructor(callback:any) {
//       super((entries, observer) => {
//         window.requestAnimationFrame(() => {
//           callback(entries, observer);
//         });
//       });
//     }
//   };
// }

const scopes_supported = ["library.read", "library.write", "mod", "openid", "profile", "offline_access"];
const scopesRequired = [
  "openid",
  "offline_access",
  "library.read",
  "library.write",
];

const oidcConfig: AuthProviderProps = {
  authority: "https://mangabaka.org/",
  client_id: "ynSWCOJlhgzDeOOwzyItgFsndFlrJlxM",
  redirect_uri: "http://localhost:3000/",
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
