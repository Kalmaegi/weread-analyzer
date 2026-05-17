import type { NormalizedBook } from "@/lib/types";

function getBookFromItem(item: any) {
  return item.book || item;
}

function normalizeProgress(value: unknown): number {
  if (typeof value !== "number") return 0;

  // 微信读书进度可能是 0-100，也可能是 0-1
  if (value > 1) {
    return Math.min(value / 100, 1);
  }

  return Math.max(0, Math.min(value, 1));
}

export function normalizeBooks(rawShelf: any): NormalizedBook[] {
  const items = Array.isArray(rawShelf)
    ? rawShelf
    : rawShelf?.books ||
    rawShelf?.shelf ||
    rawShelf?.items ||
    rawShelf?.data ||
    [];

  if (!Array.isArray(items)) {
    return [];
  }

  return items
    .map((item: any) => {
      const book = getBookFromItem(item);

      const progress = normalizeProgress(
        item.progress ??
        item.readingProgress ??
        item.readProgress ??
        item.readProgressValue ??
        item.bookProgress ??
        book.progress ??
        book.readingProgress,
      );

      const isFinished =
        Boolean(item.isFinished) ||
        Boolean(item.finishReading) ||
        Boolean(item.finished) ||
        Boolean(book.isFinished) ||
        Boolean(book.finishReading) ||
        progress >= 0.99;

      return {
        bookId: String(book.bookId ?? book.book_id ?? book.id ?? ""),
        title: String(book.title ?? book.name ?? "未知书名"),
        author: String(book.author ?? book.authorName ?? "未知作者"),
        category: String(
          book.category ??
          book.categoryName ??
          book.type ??
          item.category ??
          "未知分类",
        ),
        progress,
        isFinished,
      };
    })
    .filter((book: NormalizedBook) => book.bookId || book.title !== "未知书名");
}

