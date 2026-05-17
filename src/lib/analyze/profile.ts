type BasicMetrics = {
  totalBooks: number;
  finishRate: number;
  unreadRate: number;
};

type CategoryMetric = {
  category: string;
  ratio: number;
};

export function generateProfileTags(input: {
  basic: BasicMetrics;
  categories: CategoryMetric[];
}) {
  const tags: string[] = [];
  const { basic, categories } = input;

  const topCategoryNames = categories.slice(0, 5).map((item) => item.category);

  if (basic.totalBooks >= 300) {
    tags.push("重度书架收藏者");
  } else if (basic.totalBooks >= 100) {
    tags.push("中度书架收藏者");
  }

  if (basic.finishRate >= 0.6) {
    tags.push("高完成率读者");
  } else if (basic.finishRate < 0.3 && basic.totalBooks >= 100) {
    tags.push("高收藏低完成型读者");
  }

  if (basic.unreadRate >= 0.6) {
    tags.push("待读清单型书架使用者");
  }

  if (
    topCategoryNames.some((name) =>
      ["历史", "社会科学", "哲学", "文化", "政治", "法律"].some((keyword) =>
        name.includes(keyword),
      ),
    )
  ) {
    tags.push("思想探索型读者");
  }

  if (
    topCategoryNames.some((name) =>
      ["商业", "管理", "经济", "心理", "成长", "方法"].some((keyword) =>
        name.includes(keyword),
      ),
    )
  ) {
    tags.push("问题解决型读者");
  }

  if (
    topCategoryNames.some((name) =>
      ["小说", "文学", "诗歌", "散文", "科幻", "推理"].some((keyword) =>
        name.includes(keyword),
      ),
    )
  ) {
    tags.push("文学审美型读者");
  }

  return tags;
}

