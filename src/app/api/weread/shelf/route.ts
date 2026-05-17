import { NextRequest, NextResponse } from "next/server";
import { createWeReadService } from "@/lib/weread";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const apiKey = body.apiKey;

    if (!apiKey || typeof apiKey !== "string") {
      return NextResponse.json(
        {
          ok: false,
          error: "缺少 API Key",
        },
        { status: 400 },
      );
    }

    const weread = createWeReadService(apiKey);

    const shelf = await weread.getShelf();

    return NextResponse.json({
      ok: true,
      data: shelf,
    });
  } catch (error) {
    console.error("获取微信读书书架失败");

    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "获取微信读书书架失败",
      },
      { status: 500 },
    );
  }
}

