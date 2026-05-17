export type WeReadGatewayResult = {
  errcode?: number;
  errmsg?: string;
  upgrade_info?: {
    message?: string;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

export type WeReadApiPayload = Record<string, unknown>;

export type WeReadGatewayOptions = {
  apiKey: string;
  endpoint?: string;
  skillVersion?: string;
  timeoutMs?: number;
};

export type WeReadBookBrief = {
  bookId: string;
  title: string;
  author?: string;
  cover?: string;
  category?: string;
  intro?: string;
  readUpdateTime?: number;
  [key: string]: unknown;
};

export type WeReadShelfResult = {
  books?: WeReadBookBrief[];
  albums?: unknown[];
  mp?: unknown;
  [key: string]: unknown;
};

export type WeReadBookProgress = {
  bookId: string;
  book?: {
    progress?: number;
    chapterUid?: number;
    chapterOffset?: number;
    updateTime?: number;
    recordReadingTime?: number;
    finishTime?: number;
    isStartReading?: number;
    [key: string]: unknown;
  };
  [key: string]: unknown;
};

