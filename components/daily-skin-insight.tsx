import { View, Text } from "react-native";
import { BlurView } from "expo-blur";
import { LinearGradient } from "expo-linear-gradient";
import { Sparkles, TrendingUp, Droplets } from "lucide-react-native";

export function DailySkinInsight() {
    return (
        <View className="relative overflow-hidden rounded-2xl border border-gold/20 shadow-sm">
            {/* Base background to simulate bg-card/40 and backdrop-blur */}
            {/* NativeWind v4 supports BlurView if integrated properly, but using absolute BlurView is safer */}
            <BlurView intensity={40} tint="light" className="absolute inset-0 bg-card/40" />

            {/* Glassmorphism gradient overlay */}
            <LinearGradient
                colors={['rgba(212, 175, 55, 0.05)', 'transparent', 'rgba(212, 175, 55, 0.1)']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                className="absolute inset-0"
            />

            <View className="relative z-10 p-5">
                <View className="mb-4 flex-row items-center gap-2">
                    <View className="flex h-6 w-6 items-center justify-center rounded-full bg-gold/20">
                        <Sparkles size={12} color="#B8860B" />
                    </View>
                    <Text className="text-[10px] font-medium uppercase tracking-[2px] text-muted-foreground ml-2">
                        Daily Skin Insight
                    </Text>
                </View>

                <Text className="mb-2 font-serif text-lg font-semibold leading-snug text-foreground">
                    Your skin barrier is thriving today
                </Text>
                <Text className="mb-5 text-xs leading-relaxed text-muted-foreground">
                    Ceramide levels well-supported. Consider adding a lightweight SPF for optimal protection.
                </Text>

                <View className="flex-row flex-wrap gap-2">
                    <View className="flex-row items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5 mr-2">
                        <TrendingUp size={12} color="#B8860B" />
                        <Text className="text-[11px] font-medium text-foreground ml-1">Hydration +12%</Text>
                    </View>
                    <View className="flex-row items-center gap-1.5 rounded-full bg-secondary px-3 py-1.5">
                        <Droplets size={12} color="#B8860B" />
                        <Text className="text-[11px] font-medium text-foreground ml-1">Barrier: Excellent</Text>
                    </View>
                </View>
            </View>
        </View>
    );
}
