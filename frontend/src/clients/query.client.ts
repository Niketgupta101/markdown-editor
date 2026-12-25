import { QueryClient } from "@tanstack/react-query";
import { APIError } from "./api.client";

declare module "@tanstack/react-query" {
  interface Register {
    defaultError: APIError;
  }
}

// NOTE: one for the whole app, so code outside of components can use it too. nothing is loaded with it on the
// next.js server, where it would be shared between users
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      // asking again does not help when the server refused the request
      retry: (failureCount, { statusCode = 500 }) => statusCode >= 500 && failureCount < 2,
      // the app can run on this computer, which works without internet
      networkMode: "always",
    },
    mutations: {
      networkMode: "always",
    },
  },
});
