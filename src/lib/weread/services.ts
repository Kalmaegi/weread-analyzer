import { createWeReadGateway } from "./gateway";
import type {
  WeReadBookProgress,
  WeReadGatewayOptions,
  WeReadShelfResult,
} from "./types";

export function createWeReadService(
  apiKeyOrOptions: string | WeReadGatewayOptions,
) {
  const options =
    typeof apiKeyOrOptions === "string"
      ? { apiKey: apiKeyOrOptions }
      : apiKeyOrOptions;

  const gateway = createWeReadGateway(options);

  return {
    /**
     * 获取用户书架。
     */
    getShelf() {
      return gateway.invoke<WeReadShelfResult>("/shelf/sync");
    },

    /**
     * 搜索书籍。
     */
    searchBooks(input: { keyword: string; scope?: number }) {
      return gateway.invoke("/store/search", {
        keyword: input.keyword,
        scope: input.scope ?? 10,
      });
    },

    /**
     * 获取书籍详情。
     */
    getBookInfo(bookId: string) {
      return gateway.invoke("/book/info", {
        bookId,
      });
    },

    /**
     * 获取章节目录。
     */
    getBookChapters(bookId: string) {
      return gateway.invoke("/book/chapterinfo", {
        bookId,
      });
    },

    /**
     * 获取某本书的阅读进度。
     */
    getBookProgress(bookId: string) {
      return gateway.invoke<WeReadBookProgress>("/book/getprogress", {
        bookId,
      });
    },

    /**
     * 获取阅读统计。
     */
    getReadData(input: { mode?: "weekly" | "monthly" | "yearly" } = {}) {
      return gateway.invoke("/readdata/detail", {
        mode: input.mode ?? "monthly",
      });
    },

    /**
     * 获取笔记本概览。
     */
    getNotebooks(input: { offset?: number; count?: number } = {}) {
      return gateway.invoke("/user/notebooks", {
        offset: input.offset ?? 0,
        count: input.count ?? 20,
      });
    },

    /**
     * 获取某本书的划线。
     */
    getBookBookmarks(bookId: string) {
      return gateway.invoke("/book/bookmarklist", {
        bookId,
      });
    },

    /**
     * 获取公开点评。
     */
    getReviews(input: { bookId: string; type?: number }) {
      return gateway.invoke("/review/list", {
        bookId: input.bookId,
        type: input.type ?? 1,
      });
    },

    /**
     * 获取个性化推荐。
     */
    getRecommendations() {
      return gateway.invoke("/book/recommend");
    },

    /**
     * 获取相似书籍推荐。
     */
    getSimilarBooks(bookId: string) {
      return gateway.invoke("/book/similar", {
        bookId,
      });
    },

    /**
     * 查询网关可用接口。
     * 开发调试时有用，正式产品中可以不暴露。
     */
    listAvailableApis() {
      return gateway.invoke("/_list");
    },
  };
}

