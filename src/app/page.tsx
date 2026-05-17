"use client";

import { useMemo, useState } from "react";
import { normalizeBooks } from "@/lib/normalize/normalizeBooks";
import { getBasicMetrics } from "@/lib/analyze/basic";
import { getCategoryMetrics } from "@/lib/analyze/category";
import { generateProfileTags } from "@/lib/analyze/profile";

type ApiResponse<T> =
  | {
    ok: true;
    data: T;
  }
  | {
    ok: false;
    error: string;
  };

export default function HomePage() {
  const [apiKey, setApiKey] = useState("");
  const [rawShelf, setRawShelf] = useState<unknown>(null);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [showRawData, setShowRawData] = useState(false);

  const books = useMemo(() => {
    if (!rawShelf) return [];
    return normalizeBooks(rawShelf);
  }, [rawShelf]);

  const basic = useMemo(() => {
    return getBasicMetrics(books);
  }, [books]);

  const categories = useMemo(() => {
    return getCategoryMetrics(books);
  }, [books]);

  const tags = useMemo(() => {
    return generateProfileTags({
      basic,
      categories,
    });
  }, [basic, categories]);

  const topCategories = categories.slice(0, 5);

  async function handleAnalyze() {
    setLoading(true);
    setErrorMessage("");
    setRawShelf(null);
    setShowRawData(false);

    try {
      const response = await fetch("/api/weread/shelf", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          apiKey,
        }),
      });

      const json = (await response.json()) as ApiResponse<unknown>;

      if (!json.ok) {
        setErrorMessage(json.error || "获取书架失败");
        return;
      }

      setRawShelf(json.data);
    } catch {
      setErrorMessage("请求失败，请检查网络或稍后重试");
    } finally {
      setLoading(false);
    }
  }

  function handleDownloadJson() {
    if (!rawShelf) return;

    const blob = new Blob([JSON.stringify(rawShelf, null, 2)], {
      type: "application/json;charset=utf-8",
    });

    downloadBlob(blob, "weread-shelf.json");
  }

  function handleDownloadMarkdown() {
    const markdown = generateMarkdownReport({
      basic,
      categories: topCategories,
      tags,
    });

    const blob = new Blob([markdown], {
      type: "text/markdown;charset=utf-8",
    });

    downloadBlob(blob, "weread-reading-profile.md");
  }

  return (
    <main className="mx-auto max-w-6xl px-6 py-10">
      <HeroSection />

      <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
        <label className="text-sm font-medium text-gray-700">
          微信读书 Skill API Key
        </label>

        <div className="mt-3 flex flex-col gap-3 sm:flex-row">
          <input
            type="password"
            value={apiKey}
            onChange={(event) => setApiKey(event.target.value)}
            placeholder="wrk-xxxxxxxx"
            className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-black"
          />

          <button
            onClick={handleAnalyze}
            disabled={!apiKey || loading}
            className="rounded-lg bg-black px-6 py-2.5 text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {loading ? "分析中..." : "开始分析"}
          </button>
        </div>

        {errorMessage && (
          <p className="mt-3 text-sm text-red-600">{errorMessage}</p>
        )}

        <p className="mt-4 text-sm leading-6 text-gray-500">
          当前版本不会保存你的 API Key，也不会保存你的书架数据。API Key
          只会在本次请求中用于读取微信读书书架。
        </p>
      </section>

      {rawShelf && (
        <>
          <section className="mt-8 grid gap-4 md:grid-cols-4">
            <MetricCard title="书架总数" value={`${basic.totalBooks} 本`} />
            <MetricCard title="已读" value={`${basic.finishedBooks} 本`} />
            <MetricCard title="在读" value={`${basic.readingBooks} 本`} />
            <MetricCard
              title="完成率"
              value={`${formatPercent(basic.finishRate)}`}
            />
          </section>

          <section className="mt-8 grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border bg-white p-6 shadow-sm lg:col-span-2">
              <h2 className="text-xl font-semibold">初步阅读画像</h2>

              <div className="mt-5">
                {tags.length > 0 ? (
                  <div className="flex flex-wrap gap-2">
                    {tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">
                    暂未识别出明显阅读标签。
                  </p>
                )}
              </div>

              <div className="mt-6 space-y-4 leading-7 text-gray-700">
                <p>
                  你的书架共有{" "}
                  <strong className="text-gray-950">{basic.totalBooks}</strong>{" "}
                  本书，其中已读{" "}
                  <strong className="text-gray-950">
                    {basic.finishedBooks}
                  </strong>{" "}
                  本，在读{" "}
                  <strong className="text-gray-950">
                    {basic.readingBooks}
                  </strong>{" "}
                  本，未读{" "}
                  <strong className="text-gray-950">{basic.unreadBooks}</strong>{" "}
                  本。
                </p>

                <p>
                  整体完成率为{" "}
                  <strong className="text-gray-950">
                    {formatPercent(basic.finishRate)}
                  </strong>
                  ，平均阅读进度为{" "}
                  <strong className="text-gray-950">
                    {formatPercent(basic.averageProgress)}
                  </strong>
                  。
                </p>

                {topCategories.length > 0 && (
                  <p>
                    从分类分布看，你目前最关注的方向包括{" "}
                    <strong className="text-gray-950">
                      {topCategories.map((item) => item.category).join("、")}
                    </strong>
                    。这些分类可以作为后续判断阅读偏好的基础。
                  </p>
                )}
              </div>
            </div>

            <div className="rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">操作</h2>

              <div className="mt-5 flex flex-col gap-3">
                <button
                  onClick={handleDownloadMarkdown}
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                >
                  导出 Markdown 报告
                </button>

                <button
                  onClick={handleDownloadJson}
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                >
                  导出原始 JSON
                </button>

                <button
                  onClick={() => setShowRawData((value) => !value)}
                  className="rounded-lg border px-4 py-2 text-sm hover:bg-gray-50"
                >
                  {showRawData ? "隐藏原始数据" : "查看原始数据"}
                </button>
              </div>
            </div>
          </section>

          <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">分类偏好</h2>

            {categories.length > 0 ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b text-gray-500">
                      <th className="py-3 pr-4 font-medium">分类</th>
                      <th className="py-3 pr-4 font-medium">数量</th>
                      <th className="py-3 pr-4 font-medium">占比</th>
                      <th className="py-3 pr-4 font-medium">已读</th>
                      <th className="py-3 pr-4 font-medium">完成率</th>
                      <th className="py-3 pr-4 font-medium">平均进度</th>
                    </tr>
                  </thead>

                  <tbody>
                    {categories.slice(0, 12).map((item) => (
                      <tr key={item.category} className="border-b last:border-0">
                        <td className="py-3 pr-4">{item.category}</td>
                        <td className="py-3 pr-4">{item.count}</td>
                        <td className="py-3 pr-4">
                          {formatPercent(item.ratio)}
                        </td>
                        <td className="py-3 pr-4">{item.finishedCount}</td>
                        <td className="py-3 pr-4">
                          {formatPercent(item.finishRate)}
                        </td>
                        <td className="py-3 pr-4">
                          {formatPercent(item.averageProgress)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">
                暂未解析出分类数据。可能需要根据微信读书返回结构调整
                normalizeBooks。
              </p>
            )}
          </section>

          <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
            <h2 className="text-xl font-semibold">书籍预览</h2>

            {books.length > 0 ? (
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {books.slice(0, 20).map((book) => (
                  <div
                    key={`${book.bookId}-${book.title}`}
                    className="rounded-xl border p-4"
                  >
                    <div className="font-medium text-gray-950">
                      {book.title}
                    </div>
                    <div className="mt-1 text-sm text-gray-500">
                      {book.author || "未知作者"}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-gray-500">
                      <span className="rounded-full bg-gray-100 px-2 py-1">
                        {book.category || "未知分类"}
                      </span>
                      <span className="rounded-full bg-gray-100 px-2 py-1">
                        进度 {formatPercent(book.progress)}
                      </span>
                      {book.isFinished && (
                        <span className="rounded-full bg-green-100 px-2 py-1 text-green-700">
                          已读完
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 text-sm text-gray-500">
                暂未解析出书籍数据。请查看原始数据并调整标准化逻辑。
              </p>
            )}
          </section>

          {showRawData && (
            <section className="mt-8 rounded-2xl border bg-white p-6 shadow-sm">
              <h2 className="text-xl font-semibold">原始书架数据</h2>

              <pre className="mt-5 max-h-[520px] overflow-auto rounded-xl bg-gray-950 p-4 text-xs text-gray-100">
                {JSON.stringify(rawShelf, null, 2)}
              </pre>
            </section>
          )}
        </>
      )}
    </main>
  );
}

function HeroSection() {
  return (
    <section>
      <p className="text-sm font-medium text-gray-500">WeRead Analyzer</p>

      <h1 className="mt-3 text-4xl font-bold tracking-tight text-gray-950">
        微信读书书架分析
      </h1>

      <p className="mt-4 max-w-3xl leading-7 text-gray-600">
        输入你的微信读书 Skill API Key，系统会读取你的书架数据，并基于书籍数量、
        阅读进度、分类分布等信息生成一份基础阅读画像。
      </p>
    </section>
  );
}

function MetricCard(props: { title: string; value: string }) {
  return (
    <div className="rounded-2xl border bg-white p-6 shadow-sm">
      <div className="text-sm text-gray-500">{props.title}</div>
      <div className="mt-2 text-3xl font-semibold text-gray-950">
        {props.value}
      </div>
    </div>
  );
}

function formatPercent(value: number) {
  if (!Number.isFinite(value)) return "0.0%";
  return `${(value * 100).toFixed(1)}%`;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();

  URL.revokeObjectURL(url);
}

function generateMarkdownReport(input: {
  basic: {
    totalBooks: number;
    finishedBooks: number;
    readingBooks: number;
    unreadBooks: number;
    finishRate: number;
    averageProgress: number;
  };
  categories: Array<{
    category: string;
    count: number;
    ratio: number;
    finishRate: number;
  }>;
  tags: string[];
}) {
  const { basic, categories, tags } = input;

  return `# 微信读书阅读画像报告

## 一、总体概况

- 书架总数：${basic.totalBooks} 本
- 已读：${basic.finishedBooks} 本
- 在读：${basic.readingBooks} 本
- 未读：${basic.unreadBooks} 本
- 完成率：${formatPercent(basic.finishRate)}
- 平均阅读进度：${formatPercent(basic.averageProgress)}

## 二、阅读画像标签

${tags.length > 0
      ? tags.map((tag) => `- ${tag}`).join("\n")
      : "- 暂未识别出明显标签"
    }

## 三、主要分类偏好

${categories.length > 0
      ? categories
        .map(
          (item, index) =>
            `${index + 1}. ${item.category}：${item.count} 本，占比 ${formatPercent(
              item.ratio,
            )}，完成率 ${formatPercent(item.finishRate)}`,
        )
        .join("\n")
      : "暂无分类数据"
    }

## 四、初步分析

从书架结构看，你的主要兴趣集中在 ${categories.length > 0
      ? categories.map((item) => item.category).join("、")
      : "若干主题"
    }。

需要注意的是，书架收藏不完全等同于真实阅读偏好。
如果想得到更准确的分析，后续可以结合阅读进度、阅读时长、笔记和划线数据进一步判断。
`;
}

