"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MoodEntry } from "@/types/mood";

interface MoodCardProps {
    mood: MoodEntry;
    onDelete?: (id: string) => void;
}

export function MoodCard({ mood, onDelete }: MoodCardProps) {
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return new Intl.DateTimeFormat("zh-CN", {
            year: "numeric",
            month: "long",
            day: "numeric",
            weekday: "short",
            hour: "2-digit",
            minute: "2-digit",
        }).format(date);
    };

    const getTimeAgo = (dateString: string) => {
        const now = new Date();
        const date = new Date(dateString);
        const diffMs = now.getTime() - date.getTime();
        const diffMins = Math.floor(diffMs / (1000 * 60));
        const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
        const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

        if (diffMins < 1) return "刚刚";
        if (diffMins < 60) return `${diffMins}分钟前`;
        if (diffHours < 24) return `${diffHours}小时前`;
        if (diffDays < 7) return `${diffDays}天前`;
        return formatDate(dateString);
    };

    const getSummary = (content: string, maxLength: number = 100) => {
        if (content.length <= maxLength) return content;
        return content.substring(0, maxLength).trim() + "...";
    };

    const getMoodEmoji = (content: string) => {
        // Simple mood detection based on keywords
        const happyKeywords = ["开心", "高兴", "快乐", "棒", "好", "爱", "喜欢", "幸福", "满足", "期待"];
        const sadKeywords = ["难过", "伤心", "悲", "哭", "失望", "沮丧", "不开心", "郁闷"];
        const angryKeywords = ["生气", "愤怒", "烦", "讨厌", "恨"];
        const tiredKeywords = ["累", "疲惫", "困", "无聊"];

        const lowerContent = content.toLowerCase();

        if (happyKeywords.some(k => lowerContent.includes(k))) return "😊";
        if (sadKeywords.some(k => lowerContent.includes(k))) return "😢";
        if (angryKeywords.some(k => lowerContent.includes(k))) return "😠";
        if (tiredKeywords.some(k => lowerContent.includes(k))) return "😴";

        return "💭"; // Default thinking emoji
    };

    return (
        <Card className="group border-primary/10 bg-gradient-to-br from-card to-secondary/30 hover:border-primary/30 hover:shadow-md transition-all duration-300">
            <CardContent className="pt-4 pb-3">
                <div className="flex items-start gap-3">
                    <div className="text-2xl flex-shrink-0 pt-0.5">
                        {getMoodEmoji(mood.content)}
                    </div>

                    <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs text-muted-foreground font-medium">
                                {getTimeAgo(mood.createdAt)}
                            </span>
                            {onDelete && (
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => onDelete(mood.id)}
                                    className="opacity-0 group-hover:opacity-100 h-6 px-2 text-xs text-muted-foreground hover:text-destructive transition-all duration-200"
                                >
                                    删除
                                </Button>
                            )}
                        </div>

                        <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">
                            {getSummary(mood.content, 150)}
                        </p>

                        {mood.aiAnalysis && (
                            <div className="mt-4 pt-4 border-t border-dashed border-primary/20 animate-in fade-in duration-500">
                                <div className="bg-gradient-to-br from-primary/5 to-accent/5 rounded-xl p-4 border border-primary/10 relative overflow-hidden group-hover:border-primary/20 transition-colors">
                                    <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-primary via-primary/50 to-transparent" />

                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary/10 text-primary-foreground/90 uppercase tracking-wider">
                                            AI 陪伴
                                        </span>
                                        <span className="text-xs font-medium text-foreground/70">
                                            情绪关键词: {mood.aiAnalysis.sentiment}
                                        </span>
                                    </div>

                                    <p className="text-sm text-foreground/80 italic mb-3 leading-relaxed">
                                        "{mood.aiAnalysis.analysis}"
                                    </p>

                                    <div className="space-y-1.5">
                                        {mood.aiAnalysis.suggestions.map((suggestion, idx) => (
                                            <div key={idx} className="flex items-start gap-2 text-xs text-muted-foreground">
                                                <span className="text-primary mt-0.5">✨</span>
                                                <span>{suggestion}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        <p className="text-xs text-muted-foreground/70 mt-3">
                            {formatDate(mood.createdAt)}
                        </p>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
