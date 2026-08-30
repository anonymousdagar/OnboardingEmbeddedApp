import { getSharePointConfig } from "@/config/sharepoint";

type TokenCache = {
  accessToken: string;
  expiresAt: number;
};

let tokenCache: TokenCache | null = null;

export type GraphRequestOptions = {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  rawBody?: BodyInit;
  headers?: Record<string, string>;
};

export class GraphClient {
  async request<T>(path: string, options: GraphRequestOptions = {}): Promise<T> {
    const token = await this.getAccessToken();
    const response = await this.requestWithRetry(path, token, options);

    if (response.status === 202 || response.status === 204) {
      return undefined as T;
    }

    const responseText = await response.text();
    return (responseText ? JSON.parse(responseText) : undefined) as T;
  }

  private async requestWithRetry(path: string, token: string, options: GraphRequestOptions) {
    const url = path.startsWith("https://") ? path : `https://graph.microsoft.com/v1.0${path}`;
    const maxAttempts = 4;

    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const response = await fetch(url, {
        method: options.method ?? "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
          "Content-Type": "application/json",
          ...options.headers
        },
        body: options.rawBody ?? (options.body === undefined ? undefined : JSON.stringify(options.body))
      });

      if (response.ok) {
        return response;
      }

      if ((response.status === 429 || response.status >= 500) && attempt < maxAttempts) {
        const retryAfter = Number(response.headers.get("retry-after"));
        const delayMs = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : 250 * 2 ** attempt;
        await new Promise((resolve) => setTimeout(resolve, delayMs));
        continue;
      }

      const details = await response.text();
      throw new Error(`Microsoft Graph request failed: ${response.status} ${response.statusText} ${details}`);
    }

    throw new Error("Microsoft Graph request failed after retries.");
  }

  private async getAccessToken() {
    const now = Date.now();
    if (tokenCache && tokenCache.expiresAt > now + 60_000) {
      return tokenCache.accessToken;
    }

    const config = getSharePointConfig();
    const body = new URLSearchParams({
      client_id: config.clientId,
      client_secret: config.clientSecret,
      scope: "https://graph.microsoft.com/.default",
      grant_type: "client_credentials"
    });

    const response = await fetch(`https://login.microsoftonline.com/${config.tenantId}/oauth2/v2.0/token`, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body
    });

    if (!response.ok) {
      throw new Error(`Token acquisition failed: ${response.status} ${response.statusText} ${await response.text()}`);
    }

    const payload = (await response.json()) as { access_token: string; expires_in: number };
    tokenCache = {
      accessToken: payload.access_token,
      expiresAt: now + payload.expires_in * 1000
    };

    return payload.access_token;
  }
}

export const graphClient = new GraphClient();
