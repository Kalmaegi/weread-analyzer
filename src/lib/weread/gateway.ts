import {
  WEREAD_GATEWAY_ENDPOINT,
  WEREAD_REQUEST_TIMEOUT,
  WEREAD_SKILL_VERSION,
} from "./constants";
import {
  WeReadAuthError,
  WeReadRequestError,
  WeReadTimeoutError,
} from "./errors";
import type {
  WeReadApiPayload,
  WeReadGatewayOptions,
  WeReadGatewayResult,
} from "./types";

function assertApiKey(apiKey: string) {
  if (!apiKey || typeof apiKey !== "string") {
    throw new WeReadAuthError("缺少微信读书 API Key");
  }

  if (!apiKey.startsWith("wrk-")) {
    throw new WeReadAuthError("微信读书 API Key 格式不正确，应以 wrk- 开头");
  }
}

async function readJsonSafely(response: Response) {
  const text = await response.text();

  if (!text) {
    return null;
  }

  try {
    return JSON.parse(text);
  } catch {
    throw new WeReadRequestError("微信读书接口返回了非 JSON 响应", {
      status: response.status,
      responseText: text,
    });
  }
}

export function createWeReadGateway(options: WeReadGatewayOptions) {
  const apiKey = options.apiKey;
  const endpoint = options.endpoint ?? WEREAD_GATEWAY_ENDPOINT;
  const skillVersion = options.skillVersion ?? WEREAD_SKILL_VERSION;
  const timeoutMs = options.timeoutMs ?? WEREAD_REQUEST_TIMEOUT;

  assertApiKey(apiKey);

  async function invoke<T = WeReadGatewayResult>(
    apiName: string,
    payload: WeReadApiPayload = {},
  ): Promise<T> {
    const controller = new AbortController();

    const timer = setTimeout(() => {
      controller.abort();
    }, timeoutMs);

    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          api_name: apiName,
          skill_version: skillVersion,
          ...payload,
        }),
        signal: controller.signal,
      });

      const json = await readJsonSafely(response);

      if (!response.ok) {
        throw new WeReadRequestError(
          `微信读书接口请求失败：HTTP ${response.status}`,
          {
            status: response.status,
            raw: json,
          },
        );
      }

      const result = json as WeReadGatewayResult;

      if (
        result &&
        typeof result.errcode === "number" &&
        result.errcode !== 0
      ) {
        throw new WeReadRequestError(
          result.errmsg || `微信读书接口返回错误：${result.errcode}`,
          {
            errcode: result.errcode,
            raw: result,
          },
        );
      }

      return result as T;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        throw new WeReadTimeoutError();
      }

      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    invoke,
  };
}

