import { MoodEntry, PetData, PET_LEVEL_THRESHOLDS } from "@/types/mood";

const STORAGE_KEY = "mood-tracker-entries";

export function generateId(): string {
    return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export function getMoods(): MoodEntry[] {
    if (typeof window === "undefined") return [];

    try {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (!stored) return [];
        return JSON.parse(stored) as MoodEntry[];
    } catch {
        return [];
    }
}

export function saveMood(content: string): MoodEntry {
    const newMood: MoodEntry = {
        id: generateId(),
        content: content.trim(),
        createdAt: new Date().toISOString(),
    };

    const moods = getMoods();
    moods.unshift(newMood); // Add to beginning (newest first)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(moods));

    return newMood;
}

export function deleteMood(id: string): void {
    const moods = getMoods();
    const filtered = moods.filter((mood) => mood.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
}

export function updateMood(id: string, updates: Partial<MoodEntry>): MoodEntry | null {
    const moods = getMoods();
    const index = moods.findIndex((mood) => mood.id === id);

    if (index === -1) return null;

    const updatedMood = { ...moods[index], ...updates };
    moods[index] = updatedMood;

    localStorage.setItem(STORAGE_KEY, JSON.stringify(moods));
    return updatedMood;
}

// Pet Data Management
const PET_STORAGE_KEY = "mood-tracker-pet";

export function getPetData(): PetData {
    if (typeof window === "undefined") {
        return { exp: 0, level: "egg" };
    }

    try {
        const stored = localStorage.getItem(PET_STORAGE_KEY);
        if (!stored) return { exp: 0, level: "egg" };
        return JSON.parse(stored) as PetData;
    } catch {
        return { exp: 0, level: "egg" };
    }
}

export function addPetExp(sentiment?: string): PetData {
    const pet = getPetData();
    pet.exp += 1;
    pet.lastSentiment = sentiment || pet.lastSentiment;

    // Calculate level based on exp
    if (pet.exp >= PET_LEVEL_THRESHOLDS.adult) {
        pet.level = "adult";
    } else if (pet.exp >= PET_LEVEL_THRESHOLDS.young) {
        pet.level = "young";
    } else {
        pet.level = "egg";
    }

    localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(pet));
    return pet;
}

export function updatePetSentiment(sentiment: string): PetData {
    const pet = getPetData();
    pet.lastSentiment = sentiment;
    localStorage.setItem(PET_STORAGE_KEY, JSON.stringify(pet));
    return pet;
}

// Get recent mood summaries for context memory
export function getRecentMoodSummaries(count: number = 3): string[] {
    const moods = getMoods();
    return moods
        .slice(0, count)
        .map((mood) => {
            const sentiment = mood.aiAnalysis?.sentiment || "未分析";
            const date = new Date(mood.createdAt).toLocaleDateString("zh-CN");
            const summary = mood.content.substring(0, 50);
            return `[${date}] 情绪: ${sentiment} - ${summary}`;
        });
}

// Filter moods by keyword and date range
export function filterMoods(
    keyword: string,
    startDate?: Date,
    endDate?: Date
): MoodEntry[] {
    let moods = getMoods();

    // Filter by keyword
    if (keyword.trim()) {
        const lowerKeyword = keyword.toLowerCase();
        moods = moods.filter((mood) =>
            mood.content.toLowerCase().includes(lowerKeyword) ||
            mood.aiAnalysis?.sentiment?.toLowerCase().includes(lowerKeyword)
        );
    }

    // Filter by date range
    if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        moods = moods.filter((mood) => new Date(mood.createdAt) >= start);
    }

    if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        moods = moods.filter((mood) => new Date(mood.createdAt) <= end);
    }

    return moods;
}

// Clear all mood entries
export function clearAllMoods(): void {
    if (typeof window === "undefined") return;
    localStorage.removeItem(STORAGE_KEY);
}

// Get dates that have mood entries (for calendar view)
export function getMoodDates(): Date[] {
    const moods = getMoods();
    const dateSet = new Set<string>();

    moods.forEach((mood) => {
        const date = new Date(mood.createdAt);
        dateSet.add(date.toDateString());
    });

    return Array.from(dateSet).map((dateStr) => new Date(dateStr));
}

