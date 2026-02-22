"use client";

import { MoodCard } from "@/components/mood-card";
import { MoodEntry } from "@/types/mood";

interface MoodHistoryProps {
    moods: MoodEntry[];
    onDelete: (id: string) => void;
}

export function MoodHistory({ moods, onDelete }: MoodHistoryProps) {
    if (moods.length === 0) {
        return (
            <div className="text-center py-12 px-4">
                <div className="text-6xl mb-4">🌱</div>
                <h3 className="text-lg font-medium text-foreground/80 mb-2">
                    还没有心情记录
                </h3>
                <p className="text-sm text-muted-foreground max-w-sm mx-auto">
                    开始记录你的第一条心情吧！每一个小小的感受都值得被珍藏。
                </p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-foreground/90 flex items-center gap-2">
                    <span>📅</span>
                    心情历史
                </h2>
                <span className="text-sm text-muted-foreground">
                    共 {moods.length} 条记录
                </span>
            </div>

            <div className="space-y-3">
                {moods.map((mood) => (
                    <MoodCard
                        key={mood.id}
                        mood={mood}
                        onDelete={onDelete}
                    />
                ))}
            </div>
        </div>
    );
}
