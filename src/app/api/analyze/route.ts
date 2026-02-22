import Groq from "groq-sdk";
import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `你是一位专业且温暖的心理陪伴 AI。请分析用户输入的心情文本，输出一个 JSON 对象。

你的任务：
1. 分析当前心情
2. 如果提供了历史记录，观察用户最近的情绪趋势
3. 如果发现用户连续情绪低落，请给出更有深度的长期建议，并可以提及之前的记录

输出 JSON 格式：
{
  "sentiment": "情绪关键词 (如开心、焦虑、平静、难过等)",
  "analysis": "一段 50 字内的情感共鸣分析",
  "suggestions": ["建议1", "建议2", "建议3"],
  "trendNote": "如有历史记录，简短描述情绪趋势 (可选，20字内)"
}

规则：
- suggestions 必须是 3 条具体的、可操作的建议 (如"去喝杯温水", "深呼吸 3 次")
- 请只输出纯 JSON，不要包含任何 Markdown 格式标记或代码块
- 如果没有历史记录，trendNote 可以省略`;

export async function POST(request: Request) {
    try {
        const apiKey = process.env.GROQ_API_KEY;
        if (!apiKey) {
            console.error("GROQ_API_KEY is not set");
            return NextResponse.json(
                { error: "API key not configured" },
                { status: 500 }
            );
        }

        const groq = new Groq({ apiKey });

        const { content, recentHistory } = await request.json();

        if (!content) {
            return NextResponse.json(
                { error: "Content is required" },
                { status: 400 }
            );
        }

        // Build user message with context
        let userMessage = `当前心情记录：\n${content}`;

        if (recentHistory && recentHistory.length > 0) {
            userMessage += `\n\n最近的心情历史（供参考）：\n${recentHistory.join("\n")}`;
        }

        const completion = await groq.chat.completions.create({
            messages: [
                { role: "system", content: SYSTEM_PROMPT },
                { role: "user", content: userMessage },
            ],
            model: "llama-3.1-8b-instant",
            temperature: 0.7,
            max_tokens: 600,
        });

        const responseText = completion.choices[0]?.message?.content || "{}";

        // Clean up potential markdown code blocks
        let cleanedText = responseText
            .replace(/```json\n?/gi, "")
            .replace(/```\n?/gi, "")
            .trim();

        const result = JSON.parse(cleanedText);

        return NextResponse.json(result);
    } catch (error) {
        console.error("AI Analysis Error:", error);

        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        return NextResponse.json(
            { error: "Failed to analyze mood", details: errorMessage },
            { status: 500 }
        );
    }
}
