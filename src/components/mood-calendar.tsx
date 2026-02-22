"use client";

import { useEffect, useState } from "react";
import { DayPicker } from "react-day-picker";
import { zhCN } from "date-fns/locale";
import { format } from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { getMoodDates, getMoods } from "@/lib/storage";
import { MoodEntry } from "@/types/mood";

interface MoodCalendarProps {
    onDateSelect?: (date: Date, moods: MoodEntry[]) => void;
}

export function MoodCalendar({ onDateSelect }: MoodCalendarProps) {
    const [moodDates, setMoodDates] = useState<Date[]>([]);
    const [selectedDate, setSelectedDate] = useState<Date | undefined>();

    useEffect(() => {
        setMoodDates(getMoodDates());
    }, []);

    const handleDateSelect = (date: Date | undefined) => {
        setSelectedDate(date);
        if (date && onDateSelect) {
            const allMoods = getMoods();
            const moodsOnDate = allMoods.filter((mood) => {
                const moodDate = new Date(mood.createdAt);
                return moodDate.toDateString() === date.toDateString();
            });
            onDateSelect(date, moodsOnDate);
        }
    };

    // Custom modifier for days with mood entries
    const modifiers = {
        hasMood: moodDates,
    };

    return (
        <Card className="border-primary/10 bg-gradient-to-br from-card to-secondary/30">
            <CardContent className="pt-4 pb-4">
                <div className="space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between">
                        <h3 className="text-sm font-medium text-foreground/80 flex items-center gap-2">
                            <span>📅</span>
                            日历视图
                        </h3>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <span className="w-2 h-2 rounded-full bg-primary"></span>
                            有记录的日期
                        </div>
                    </div>

                    {/* Calendar */}
                    <div className="flex justify-center mood-calendar-wrapper">
                        <DayPicker
                            mode="single"
                            selected={selectedDate}
                            onSelect={handleDateSelect}
                            locale={zhCN}
                            showOutsideDays
                            modifiers={modifiers}
                            modifiersClassNames={{
                                hasMood: "has-mood-dot",
                            }}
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
                                selected: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground focus:bg-primary focus:text-primary-foreground",
                                today: "bg-accent text-accent-foreground font-semibold",
                                outside: "text-muted-foreground/50",
                                disabled: "text-muted-foreground opacity-50",
                                hidden: "invisible",
                            }}
                        />
                    </div>

                    {/* Selected date info */}
                    {selectedDate && (
                        <div className="text-center text-sm text-muted-foreground animate-in fade-in duration-200">
                            已选择: {format(selectedDate, "yyyy年MM月dd日", { locale: zhCN })}
                        </div>
                    )}
                </div>
            </CardContent>
        </Card>
    );
}


