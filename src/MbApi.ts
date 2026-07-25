import type {paths} from "@/generated/mb-api.d.ts";
import {setTimeoutPromise} from "@/utils/setTimeoutPromise.ts";
import createClient, {type FetchResponse} from "openapi-fetch";
import type {AuthContextProps} from "react-oidc-context";

const client = createClient<paths>({
  baseUrl: "https://api.mangabaka.org/",
});

type AcceptedMethods = 'GET' | 'PUT' | 'POST' | 'DELETE' | 'OPTIONS' | 'HEAD' | 'PATCH' | 'TRACE';
type ClientInterface = typeof client;

interface State {
  auth: AuthContextProps | null;
}

const state: State = {
  auth: null,
};

export const MbApiManager = {
  setAuth: (auth: AuthContextProps) => {
    state.auth = auth;
  },
  hasAuth: () => {
    return state.auth !== null;
  },
  clearAuth: () => {
    state.auth = null;
  }
};

// The typing is bodged, but this isn't an issue because the exposed mbApi is strictly typed again and any usage of it should therefore be correct
const wrapMethod = <M extends AcceptedMethods>(method: M): ClientInterface[M] => {
  return (async (path: string, options: Record<string, unknown> = {}) => {
    const token = state.auth?.user?.access_token;
    const signinSilent = state.auth?.signinSilent;

    const headers = new Headers(options.headers as Record<string, string> | undefined);
    // Add the Authorization header if a token is available
    if (token) {
      headers.set('Authorization', `Bearer ${token}`);
    }

    // Forward request
    let res;
    let retryCount = 0;
    while (!res && retryCount < 5) {
      res = (await (client[method] as Function)(path, {...options, headers})) as FetchResponse<{}, {}, '/'>;
      if (res.response.status === 429) {
        const retryAfter = res.response.headers.get('Retry-After');
        if (retryAfter) {
          await setTimeoutPromise(parseInt(retryAfter) * 1000);
        } else {
          await setTimeoutPromise(Math.pow(2, retryCount) * 5000);
        }
        retryCount++;
        res = null;
      } else if (res.response.status === 401) {
        if (signinSilent) {
          // This will also mutate the AuthContext state to store the new token
          const freshUser = await signinSilent();
          if (freshUser?.access_token) {
            headers.set('Authorization', `Bearer ${freshUser.access_token}`);
            res = null;
          }
        }
      }
    }
    return res;
  }) as ClientInterface[M];
};

export const mbApi: ClientInterface = {
  'GET': wrapMethod('GET'),
  'PUT': wrapMethod('PUT'),
  'POST': wrapMethod('POST'),
  'DELETE': wrapMethod('DELETE'),
  'OPTIONS': wrapMethod('OPTIONS'),
  'HEAD': wrapMethod('HEAD'),
  'PATCH': wrapMethod('PATCH'),
  'TRACE': wrapMethod('TRACE'),
  request: () => {
    throw new Error('Not implemented');
  },
  use: () => {
    throw new Error('Not implemented');
  },
  eject: () => {
    throw new Error('Not implemented');
  },
};

