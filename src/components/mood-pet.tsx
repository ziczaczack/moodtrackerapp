"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Egg, Bird, Cat, Sparkles, Heart } from "lucide-react";
import { PetData, PetLevel, PET_LEVEL_THRESHOLDS } from "@/types/mood";
import { getPetData } from "@/lib/storage";

interface MoodPetProps {
    triggerJump?: boolean;
    onJumpComplete?: () => void;
}

// Sentiment to emotion mapping
const sentimentColors: Record<string, { bg: string; glow: string; emoji: string }> = {
    开心: { bg: "from-yellow-400 to-amber-500", glow: "shadow-yellow-400/50", emoji: "😊" },
    快乐: { bg: "from-yellow-400 to-amber-500", glow: "shadow-yellow-400/50", emoji: "😄" },
    幸福: { bg: "from-pink-400 to-rose-500", glow: "shadow-pink-400/50", emoji: "💕" },
    平静: { bg: "from-teal-400 to-cyan-500", glow: "shadow-teal-400/50", emoji: "😌" },
    放松: { bg: "from-teal-400 to-cyan-500", glow: "shadow-teal-400/50", emoji: "🌿" },
    焦虑: { bg: "from-orange-400 to-red-500", glow: "shadow-orange-400/50", emoji: "😰" },
    紧张: { bg: "from-orange-400 to-red-500", glow: "shadow-orange-400/50", emoji: "😬" },
    难过: { bg: "from-blue-400 to-indigo-500", glow: "shadow-blue-400/50", emoji: "😢" },
    伤心: { bg: "from-blue-400 to-indigo-500", glow: "shadow-blue-400/50", emoji: "😞" },
    疲惫: { bg: "from-gray-400 to-slate-500", glow: "shadow-gray-400/50", emoji: "😴" },
    累: { bg: "from-gray-400 to-slate-500", glow: "shadow-gray-400/50", emoji: "😪" },
    愤怒: { bg: "from-red-500 to-rose-600", glow: "shadow-red-500/50", emoji: "😠" },
    生气: { bg: "from-red-500 to-rose-600", glow: "shadow-red-500/50", emoji: "😤" },
};

const defaultStyle = { bg: "from-primary to-primary/70", glow: "shadow-primary/30", emoji: "💭" };

function getStyleForSentiment(sentiment?: string) {
    if (!sentiment) return defaultStyle;
    for (const [key, value] of Object.entries(sentimentColors)) {
        if (sentiment.includes(key)) return value;
    }
    return defaultStyle;
}

const levelNames: Record<PetLevel, string> = {
    egg: "神秘蛋蛋",
    young: "小精灵",
    adult: "守护兽",
};

export function MoodPet({ triggerJump = false, onJumpComplete }: MoodPetProps) {
    const [pet, setPet] = useState<PetData | null>(null);
    const [isLoaded, setIsLoaded] = useState(false);

    useEffect(() => {
        setPet(getPetData());
        setIsLoaded(true);
    }, []);

    useEffect(() => {
        if (triggerJump && onJumpComplete) {
            const timer = setTimeout(onJumpComplete, 600);
            return () => clearTimeout(timer);
        }
    }, [triggerJump, onJumpComplete]);

    // Refresh pet data when triggered
    useEffect(() => {
        if (triggerJump) {
            setPet(getPetData());
        }
    }, [triggerJump]);

    if (!isLoaded || !pet) {
        return (
            <div className="flex items-center justify-center h-32">
                <div className="w-16 h-16 bg-muted/50 rounded-full animate-pulse" />
            </div>
        );
    }

    const style = getStyleForSentiment(pet.lastSentiment);
    const nextLevel = pet.level === "egg" ? "young" : pet.level === "young" ? "adult" : null;
    const nextThreshold = nextLevel ? PET_LEVEL_THRESHOLDS[nextLevel] : pet.exp;
    const currentThreshold = PET_LEVEL_THRESHOLDS[pet.level];
    const progress = nextLevel
        ? ((pet.exp - currentThreshold) / (nextThreshold - currentThreshold)) * 100
        : 100;

    const PetIcon = pet.level === "egg" ? Egg : pet.level === "young" ? Bird : Cat;

    return (
        <div className="flex flex-col items-center gap-3 py-4">
            {/* Pet Container */}
            <motion.div
                className="relative"
                animate={triggerJump ? {
                    y: [0, -20, 0],
                    scale: [1, 1.1, 1],
                } : {
                    y: [0, -8, 0],
                }}
                transition={triggerJump ? {
                    duration: 0.5,
                    ease: "easeOut",
                } : {
                    duration: 3,
                    repeat: Infinity,
                    ease: "easeInOut",
                }}
            >
                {/* Glow effect */}
                <div className={`absolute inset-0 rounded-full bg-gradient-to-br ${style.bg} blur-xl opacity-40 scale-125`} />

                {/* Main pet circle */}
                <div className={`relative w-20 h-20 rounded-full bg-gradient-to-br ${style.bg} shadow-lg ${style.glow} flex items-center justify-center`}>
                    <PetIcon className="w-10 h-10 text-white drop-shadow-md" />

                    {/* Sparkle effects on jump */}
                    <AnimatePresence>
                        {triggerJump && (
                            <>
                                <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                    className="absolute -top-2 -right-2"
                                >
                                    <Sparkles className="w-5 h-5 text-yellow-400" />
                                </motion.div>
                                <motion.div
                                    initial={{ opacity: 0, scale: 0 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0 }}
                                    transition={{ delay: 0.1 }}
                                    className="absolute -bottom-1 -left-2"
                                >
                                    <Heart className="w-4 h-4 text-pink-400" />
                                </motion.div>
                            </>
                        )}
                    </AnimatePresence>
                </div>

                {/* Sentiment emoji */}
                <motion.div
                    className="absolute -top-1 -right-1 text-lg"
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
                >
                    {style.emoji}
                </motion.div>
            </motion.div>

            {/* Pet Info */}
            <div className="text-center space-y-1">
                <p className="text-sm font-medium text-foreground/90">
                    {levelNames[pet.level]}
                </p>
                {pet.lastSentiment && (
                    <p className="text-xs text-muted-foreground">
                        当前心情: {pet.lastSentiment}
                    </p>
                )}
            </div>

            {/* Experience Bar */}
            <div className="w-full max-w-[160px] space-y-1">
                <div className="flex justify-between text-xs text-muted-foreground">
                    <span>EXP</span>
                    <span>{pet.exp} / {nextThreshold}</span>
                </div>
                <div className="h-2 bg-muted/50 rounded-full overflow-hidden">
                    <motion.div
                        className={`h-full bg-gradient-to-r ${style.bg} rounded-full`}
                        initial={{ width: 0 }}
                        animate={{ width: `${Math.min(progress, 100)}%` }}
                        transition={{ duration: 0.5, ease: "easeOut" }}
                    />
                </div>
                {nextLevel && (
                    <p className="text-xs text-center text-muted-foreground/70">
                        距离进化还需 {nextThreshold - pet.exp} 次记录
                    </p>
                )}
            </div>
        </div>
    );
}
