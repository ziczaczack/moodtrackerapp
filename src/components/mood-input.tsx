"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { saveMood, getRecentMoodSummaries, addPetExp } from "@/lib/storage";
import { MoodEntry } from "@/types/mood";

interface MoodInputProps {
    onMoodSaved: (mood: MoodEntry) => void;
    onMoodAnalysisComplete: (mood: MoodEntry) => void;
    onPetExpGained?: () => void;
}

export function MoodInput({ onMoodSaved, onMoodAnalysisComplete, onPetExpGained }: MoodInputProps) {
    const [content, setContent] = useState("");
    const [isSaving, setIsSaving] = useState(false);
    const [isAnalyzing, setIsAnalyzing] = useState(false);

    const handleSave = async () => {
        if (!content.trim()) return;

        setIsSaving(true);

        // 1. Save locally immediately
        const newMood = saveMood(content);
        onMoodSaved(newMood);
        setContent("");
        setIsSaving(false);

        // 2. Get recent history for context memory
        const recentHistory = getRecentMoodSummaries(3);

        // 3. Trigger AI Analysis with context
        setIsAnalyzing(true);
        try {
            const response = await fetch("/api/analyze", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    content: newMood.content,
                    recentHistory
                }),
            });

            if (!response.ok) throw new Error("Analysis failed");

            const analysis = await response.json();

            // 4. Update with analysis results
            const { updateMood } = await import("@/lib/storage");
            const updatedMood = updateMood(newMood.id, { aiAnalysis: analysis });

            if (updatedMood) {
                onMoodAnalysisComplete(updatedMood);

                // 5. Add pet exp and trigger animation
                addPetExp(analysis.sentiment);
                onPetExpGained?.();
            }
        } catch (error) {
            console.error("Failed to analyze mood:", error);
        } finally {
            setIsAnalyzing(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
            handleSave();
        }
    };

    return (
        <Card className="w-full border-primary/20 bg-gradient-to-br from-card to-primary/5 shadow-lg transition-all duration-300 hover:shadow-xl relative overflow-hidden">
            {isAnalyzing && (
                <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary to-transparent opacity-50 animate-pulse" />
            )}
            <CardContent className="pt-6">
                <div className="space-y-4">
                    <div className="text-center">
                        <h2 className="text-xl font-semibold text-foreground/90">
                            今天心情如何？ 💭
                        </h2>
                        <p className="text-sm text-muted-foreground mt-1">
                            {isAnalyzing ? "正在用心感受你的心情..." : "记录下此刻的感受，让心情有迹可循"}
                        </p>
                    </div>

                    <Textarea
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        onKeyDown={handleKeyDown}
                        disabled={isAnalyzing}
                        placeholder="在这里写下你的心情...&#10;&#10;可以是今天发生的事情、此刻的感受、或者任何想说的话..."
                        className="min-h-[160px] resize-none text-base leading-relaxed bg-background/50 border-primary/20 focus:border-primary/40 transition-all duration-200 placeholder:text-muted-foreground/60 disabled:opacity-50"
                    />

                    <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                            按 Ctrl + Enter 快速保存
                        </span>
                        <Button
                            onClick={handleSave}
                            disabled={!content.trim() || isSaving || isAnalyzing}
                            className="px-6 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 transition-all duration-300 shadow-md hover:shadow-lg disabled:opacity-70"
                        >
                            {isSaving ? (
                                <span className="flex items-center gap-2">
                                    <span className="animate-spin">✨</span>
                                    保存中...
                                </span>
                            ) : isAnalyzing ? (
                                <span className="flex items-center gap-2">
                                    <span className="animate-pulse">🧠</span>
                                    AI 分析中...
                                </span>
                            ) : (
                                <span className="flex items-center gap-2">
                                    <span>保存 & 分析</span>
                                    <span>✨</span>
                                </span>
                            )}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
