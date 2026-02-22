"use client";

import { useEffect, useState, useMemo } from "react";
import { format } from "date-fns";
import { zhCN } from "date-fns/locale";
import { MoodInput } from "@/components/mood-input";
import { MoodHistory } from "@/components/mood-history";
import { MoodPet } from "@/components/mood-pet";
import { MoodFilters, FilterState } from "@/components/mood-filters";
import { MoodCalendar } from "@/components/mood-calendar";
import { DataSettings } from "@/components/data-settings";
import { MoodEntry } from "@/types/mood";
import { getMoods, deleteMood, filterMoods } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { List, Calendar, X } from "lucide-react";

type ViewType = "list" | "calendar";

export default function Home() {
  const [moods, setMoods] = useState<MoodEntry[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [petJump, setPetJump] = useState(false);
  const [currentView, setCurrentView] = useState<ViewType>("list");
  const [filters, setFilters] = useState<FilterState>({
    keyword: "",
    dateRange: undefined,
  });

  // For calendar view: selected date and its moods
  const [calendarSelectedDate, setCalendarSelectedDate] = useState<Date | null>(null);
  const [calendarSelectedMoods, setCalendarSelectedMoods] = useState<MoodEntry[]>([]);

  useEffect(() => {
    // Load moods from localStorage on client-side
    setMoods(getMoods());
    setIsLoaded(true);
  }, []);

  // Filtered moods based on current filters
  const filteredMoods = useMemo(() => {
    return filterMoods(
      filters.keyword,
      filters.dateRange?.from,
      filters.dateRange?.to
    );
  }, [filters, moods]);

  const handleMoodSaved = (newMood: MoodEntry) => {
    setMoods((prev) => [newMood, ...prev]);
  };

  const handleMoodAnalysisComplete = (updatedMood: MoodEntry) => {
    setMoods((prev) => prev.map((mood) => (mood.id === updatedMood.id ? updatedMood : mood)));
  };

  const handlePetExpGained = () => {
    setPetJump(true);
  };

  const handlePetJumpComplete = () => {
    setPetJump(false);
  };

  const handleDelete = (id: string) => {
    deleteMood(id);
    setMoods((prev) => prev.filter((mood) => mood.id !== id));
    // Also update calendar selected moods if in calendar view
    setCalendarSelectedMoods((prev) => prev.filter((mood) => mood.id !== id));
  };

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
  };

  const handleDataCleared = () => {
    setMoods([]);
    setCalendarSelectedMoods([]);
    setCalendarSelectedDate(null);
  };

  const handleCalendarDateSelect = (date: Date, moodsOnDate: MoodEntry[]) => {
    // Stay in calendar view, show moods for selected date below the calendar
    setCalendarSelectedDate(date);
    setCalendarSelectedMoods(moodsOnDate);
  };

  const clearCalendarSelection = () => {
    setCalendarSelectedDate(null);
    setCalendarSelectedMoods([]);
  };

  // When switching views, clear the calendar selection
  const handleViewChange = (view: ViewType) => {
    setCurrentView(view);
    if (view === "list") {
      clearCalendarSelection();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-secondary/30 to-accent/20">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl" />
        <div className="absolute top-1/2 -left-40 w-96 h-96 bg-accent/15 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 right-1/3 w-72 h-72 bg-secondary/20 rounded-full blur-3xl" />
      </div>

      <main className="relative z-10 max-w-2xl mx-auto px-4 py-8 sm:py-12">
        {/* Header */}
        <header className="text-center mb-6">
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-primary to-accent-foreground bg-clip-text text-transparent mb-2">
            心情小记
          </h1>
          <p className="text-muted-foreground text-sm sm:text-base">
            记录每一刻的心情，让生活更有温度
          </p>
        </header>

        {/* Mood Pet Section */}
        <section className="mb-6">
          <MoodPet
            triggerJump={petJump}
            onJumpComplete={handlePetJumpComplete}
          />
        </section>

        {/* Mood Input Section */}
        <section className="mb-8 sm:mb-12">
          <MoodInput
            onMoodSaved={handleMoodSaved}
            onMoodAnalysisComplete={handleMoodAnalysisComplete}
            onPetExpGained={handlePetExpGained}
          />
        </section>

        {/* View Toggle Tabs */}
        <section className="mb-4">
          <div className="flex gap-2 justify-center">
            <Button
              variant={currentView === "list" ? "default" : "outline"}
              size="sm"
              onClick={() => handleViewChange("list")}
              className={`gap-2 ${currentView === "list" ? "" : "border-primary/20 hover:border-primary/40"}`}
            >
              <List className="w-4 h-4" />
              列表视图
            </Button>
            <Button
              variant={currentView === "calendar" ? "default" : "outline"}
              size="sm"
              onClick={() => handleViewChange("calendar")}
              className={`gap-2 ${currentView === "calendar" ? "" : "border-primary/20 hover:border-primary/40"}`}
            >
              <Calendar className="w-4 h-4" />
              日历视图
            </Button>
          </div>
        </section>

        {/* Content based on current view */}
        <section className={`transition-opacity duration-500 ${isLoaded ? "opacity-100" : "opacity-0"}`}>
          {currentView === "list" ? (
            <div className="space-y-4">
              {/* Filters */}
              <MoodFilters value={filters} onChange={handleFilterChange} />

              {/* Mood History */}
              <MoodHistory moods={filteredMoods} onDelete={handleDelete} />
            </div>
          ) : (
            <div className="space-y-4">
              <MoodCalendar onDateSelect={handleCalendarDateSelect} />

              {/* Selected date moods in calendar view */}
              {calendarSelectedDate && (
                <Card className="border-primary/10 bg-gradient-to-br from-card to-secondary/30 animate-in fade-in slide-in-from-top-2 duration-300">
                  <CardContent className="pt-4 pb-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="text-sm font-medium text-foreground/80">
                        📝 {format(calendarSelectedDate, "yyyy年MM月dd日", { locale: zhCN })} 的记录
                      </h3>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={clearCalendarSelection}
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <X className="w-3 h-3 mr-1" />
                        关闭
                      </Button>
                    </div>

                    {calendarSelectedMoods.length > 0 ? (
                      <div className="space-y-2">
                        {calendarSelectedMoods.map((mood) => (
                          <div
                            key={mood.id}
                            className="p-3 bg-background/50 rounded-lg border border-primary/10"
                          >
                            <p className="text-sm text-foreground/85 leading-relaxed whitespace-pre-wrap">
                              {mood.content}
                            </p>
                            {mood.aiAnalysis && (
                              <p className="text-xs text-muted-foreground mt-2">
                                情绪: {mood.aiAnalysis.sentiment}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        这一天还没有记录 🌱
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </section>

        {/* Data Settings Section */}
        <section className="mt-8">
          <DataSettings onDataCleared={handleDataCleared} />
        </section>

        {/* Footer */}
        <footer className="mt-12 text-center text-xs text-muted-foreground/60">
          <p>用心记录，让美好留痕 ✨</p>
        </footer>
      </main>
    </div>
  );
}


