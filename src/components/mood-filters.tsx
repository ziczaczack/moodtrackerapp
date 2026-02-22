"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { DayPicker, DateRange } from "react-day-picker";
import { Search, Calendar, X, ChevronLeft, ChevronRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export interface FilterState {
    keyword: string;
    dateRange: DateRange | undefined;
}

interface MoodFiltersProps {
    value: FilterState;
    onChange: (filters: FilterState) => void;
}

export function MoodFilters({ value, onChange }: MoodFiltersProps) {
    const [showCalendar, setShowCalendar] = useState(false);

    const handleKeywordChange = (keyword: string) => {
        onChange({ ...value, keyword });
    };

    const handleDateRangeChange = (dateRange: DateRange | undefined) => {
        onChange({ ...value, dateRange });
    };

    const clearFilters = () => {
        setShowCalendar(false);
        onChange({ keyword: "", dateRange: undefined });
    };

    const hasActiveFilters = value.keyword || value.dateRange?.from;

    const formatDateRange = () => {
        if (!value.dateRange?.from) return "选择日期范围";
        if (!value.dateRange.to) return format(value.dateRange.from, "yyyy/MM/dd", { locale: zhCN });
        return `${format(value.dateRange.from, "MM/dd", { locale: zhCN })} - ${format(value.dateRange.to, "MM/dd", { locale: zhCN })}`;
    };

    return (
        <Card className="border-primary/10 bg-gradient-to-br from-card to-secondary/30">
            <CardContent className="pt-4 pb-4">
                <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                            <Search className="w-4 h-4" />
                            筛选与查找
                        </h3>
                        {hasActiveFilters && (
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={clearFilters}
                                className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                            >
                                <X className="w-3 h-3 mr-1" />
                                清除筛选
                            </Button>
                        )}
                    </div>

                    {/* Search and Date Filter Row */}
                    <div className="flex flex-col sm:flex-row gap-2">
                        {/* Keyword Search */}
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                            <Input
                                placeholder="搜索心情内容..."
                                value={value.keyword}
                                onChange={(e) => handleKeywordChange(e.target.value)}
                                className="pl-9 bg-background/50 border-primary/20 focus:border-primary/40"
                            />
                        </div>

                        {/* Date Range Button */}
                        <Button
                            variant="outline"
                            onClick={() => setShowCalendar(!showCalendar)}
                            className={`justify-start gap-2 border-primary/20 hover:border-primary/40 bg-background/50 ${value.dateRange?.from ? "text-foreground" : "text-muted-foreground"
                                }`}
                        >
                            <Calendar className="w-4 h-4" />
                            <span className="text-sm">{formatDateRange()}</span>
                        </Button>
                    </div>

                    {/* Date Picker Dropdown */}
                    {showCalendar && (
                        <div className="mt-2 p-3 bg-background/80 rounded-lg border border-primary/20 animate-in fade-in slide-in-from-top-2 duration-200">
                            <DayPicker
                                mode="range"
                                selected={value.dateRange}
                                onSelect={handleDateRangeChange}
                                locale={zhCN}
                                showOutsideDays
                                className="mx-auto"
                                components={{
                                    Chevron: ({ orientation }) => {
                                        const Icon = orientation === "left" ? ChevronLeft : ChevronRight;
                                        return <Icon className="w-4 h-4" />;
                                    },
                                }}
                                classNames={{
                                    months: "flex flex-col gap-4",
                                    month: "space-y-4",
                                    month_caption: "flex justify-center relative items-center h-9",
                                    caption_label: "text-sm font-medium",
                                    nav: "flex items-center justify-between absolute inset-x-0",
                                    button_previous: "h-7 w-7 bg-transparent p-0 opacity-60 hover:opacity-100 inline-flex items-center justify-center rounded-md border border-input hover:bg-accent hover:text-accent-foreground absolute left-0",
                                    button_next: "h-7 w-7 bg-transparent p-0 opacity-60 hover:opacity-100 inline-flex items-center justify-center rounded-md border border-input hover:bg-accent hover:text-accent-foreground absolute right-0",
                                    month_grid: "w-full border-collapse",
                                    weekdays: "flex w-full",
                                    weekday: "text-muted-foreground w-9 font-normal text-[0.8rem] text-center",
                                    week: "flex w-full mt-2",
                                    day: "h-9 w-9 text-center text-sm p-0 relative",
                                    day_button: "h-9 w-9 p-0 font-normal rounded-md hover:bg-accent hover:text-accent-foreground inline-flex items-center justify-center transition-colors",
                                    range_start: "rounded-l-md",
                                    range_end: "rounded-r-md",
                                    selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                                    today: "bg-accent text-accent-foreground",
                                    outside: "text-muted-foreground/50",
                                    disabled: "text-muted-foreground opacity-50",
                                    range_middle: "bg-primary/20 text-foreground",
                                    hidden: "invisible",
                                }}
                            />
                            <div className="mt-3 flex justify-end">
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setShowCalendar(false)}
                                    className="text-xs"
                                >
                                    完成
                                </Button>
                            </div>
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}

