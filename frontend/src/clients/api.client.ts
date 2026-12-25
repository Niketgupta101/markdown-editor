import axios, { AxiosError } from "axios";
import { API_URL } from "src/constants";

// do not use directly, use the data provider instead
export const apiClient = axios.create({
  baseURL: API_URL,
  // the only one that can finish a request after the page is closed, see "keepalive" in the data provider
  adapter: "fetch",
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(APIError.from(error)),
);

/** A failed request, with a message meant for the user. */
export class APIError extends Error {
  constructor(
    message: string,
    // missing when the server could not be reached
    readonly statusCode?: number,
    options?: ErrorOptions,
  ) {
    super(message, options);
  }

  static from(error: unknown) {
    if (!(error instanceof AxiosError) || !error.response) {
      return new APIError("The server could not be reached. Please try again.", undefined, { cause: error });
    }

    const { status, data } = error.response;
    // without a message it is not an answer from our backend, such as a proxy error
    return new APIError(String(data?.message ?? "Something went wrong. Please try again."), status, { cause: error });
  }
}
