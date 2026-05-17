export type WeReadErrorMeta = {
  status?: number;
  errcode?: number;
  responseText?: string;
  raw?: unknown;
};

export class WeReadRequestError extends Error {
  readonly meta: WeReadErrorMeta;

  constructor(message: string, meta: WeReadErrorMeta = {}) {
    super(message);
    this.name = "WeReadRequestError";
    this.meta = meta;
  }
}

export class WeReadAuthError extends WeReadRequestError {
  constructor(message = "微信读书 API Key 无效或缺失") {
    super(message);
    this.name = "WeReadAuthError";
  }
}

export class WeReadTimeoutError extends WeReadRequestError {
  constructor(message = "微信读书接口请求超时") {
    super(message);
    this.name = "WeReadTimeoutError";
  }
}

