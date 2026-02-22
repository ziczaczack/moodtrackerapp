"use client";

import { useState } from "react";
import { Download, Trash2, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { getMoods, clearAllMoods, getPetData } from "@/lib/storage";

interface DataSettingsProps {
    onDataCleared?: () => void;
}

export function DataSettings({ onDataCleared }: DataSettingsProps) {
    const [showConfirm, setShowConfirm] = useState(false);

    const handleExport = () => {
        const moods = getMoods();
        const pet = getPetData();

        const exportData = {
            exportedAt: new Date().toISOString(),
            version: "1.0",
            moods,
            pet,
        };

        const blob = new Blob([JSON.stringify(exportData, null, 2)], {
            type: "application/json",
        });

        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mood-tracker-backup-${new Date().toISOString().split("T")[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleClearAll = () => {
        clearAllMoods();
        setShowConfirm(false);
        onDataCleared?.();
    };

    return (
        <Card className="border-primary/10 bg-gradient-to-br from-card to-secondary/30">
            <CardContent className="pt-4 pb-4">
                <div className="space-y-4">
                    {/* Header */}
                    <h3 className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                        <span>⚙️</span>
                        数据管理
                    </h3>

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row gap-2">
                        {/* Export Button */}
                        <Button
                            variant="outline"
                            onClick={handleExport}
                            className="flex-1 justify-center gap-2 border-primary/20 hover:border-primary/40 bg-background/50 hover:bg-primary/5"
                        >
                            <Download className="w-4 h-4" />
                            导出数据 (JSON)
                        </Button>

                        {/* Clear Button */}
                        {!showConfirm ? (
                            <Button
                                variant="outline"
                                onClick={() => setShowConfirm(true)}
                                className="flex-1 justify-center gap-2 border-destructive/30 text-destructive/80 hover:border-destructive/50 hover:bg-destructive/5 hover:text-destructive"
                            >
                                <Trash2 className="w-4 h-4" />
                                清除所有记录
                            </Button>
                        ) : (
                            <div className="flex-1 flex gap-2 animate-in fade-in duration-200">
                                <Button
                                    variant="destructive"
                                    onClick={handleClearAll}
                                    className="flex-1 gap-1"
                                >
                                    <AlertTriangle className="w-4 h-4" />
                                    确认删除
                                </Button>
                                <Button
                                    variant="outline"
                                    onClick={() => setShowConfirm(false)}
                                    className="border-primary/20"
                                >
                                    取消
                                </Button>
                            </div>
                        )}
                    </div>

                    {/* Warning Text */}
                    {showConfirm && (
                        <p className="text-xs text-destructive/80 text-center animate-in fade-in duration-200">
                            ⚠️ 此操作将永久删除所有心情记录，且无法恢复！
                        </p>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}
