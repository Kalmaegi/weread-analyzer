import type { NormalizedBook } from "@/lib/types";

export function getCategoryMetrics(books: NormalizedBook[]) {
  const groups = new Map<string, NormalizedBook[]>();

  for (const book of books) {
    const category = book.category || "未知分类";
    const list = groups.get(category) ?? [];
    list.push(book);
    groups.set(category, list);
  }

  return Array.from(groups.entries())
    .map(([category, list]) => {
      const count = list.length;
      const finishedCount = list.filter((book) => book.isFinished).length;

      const averageProgress =
        count === 0
          ? 0
          : list.reduce((sum, book) => sum + book.progress, 0) / count;

      return {
        category,
        count,
        ratio: books.length === 0 ? 0 : count / books.length,
        finishedCount,
        finishRate: count === 0 ? 0 : finishedCount / count,
        averageProgress,
      };
    })
    .sort((a, b) => b.count - a.count);
}

