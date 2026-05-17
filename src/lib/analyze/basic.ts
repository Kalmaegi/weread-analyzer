import type { NormalizedBook } from "../types";

export function getBasicMetrics(books: NormalizedBook[]) {
  const totalBooks = books.length;

  const finishedBooks = books.filter((book) => book.isFinished).length;

  const readingBooks = books.filter(
    (book) => !book.isFinished && book.progress > 0,
  ).length;

  const unreadBooks = books.filter((book) => book.progress === 0).length;

  const averageProgress =
    totalBooks === 0
      ? 0
      : books.reduce((sum, book) => sum + book.progress, 0) / totalBooks;

  return {
    totalBooks,
    finishedBooks,
    readingBooks,
    unreadBooks,
    finishRate: totalBooks === 0 ? 0 : finishedBooks / totalBooks,
    unreadRate: totalBooks === 0 ? 0 : unreadBooks / totalBooks,
    averageProgress,
  };
}

