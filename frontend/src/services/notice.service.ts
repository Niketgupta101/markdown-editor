import { APIError } from "src/clients/api.client";

const logTag = "[noticeService]";

let message: string | null = null;
const listeners = new Set<() => void>();

/** Tells the user about a problem, from anywhere in the app. */
export const noticeService = {
  setMessage: (value: string | null) => {
    message = value;
    listeners.forEach((it) => it());
  },
  getMessage: () => {
    return message;
  },
  showError: (title: string, error: unknown) => {
    console.error(logTag, title, error);
    noticeService.setMessage(`${title} ${error instanceof APIError ? error.message : "Please try again."}`);
  },
  subscribe: (listener: () => void) => {
    listeners.add(listener);

    return () => {
      listeners.delete(listener);
    };
  },
};
