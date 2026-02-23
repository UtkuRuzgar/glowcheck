import { View, Text } from "react-native"

import { DailySkinInsight } from "./daily-skin-insight"
import { TrendingPicks } from "./trending-picks"

interface HomeViewProps {
    onProductClick: (id: string) => void
}

export function HomeView({ onProductClick }: HomeViewProps) {
    return (
        <View className="px-5 pb-6">
            {/* Greeting */}
            <View className="mb-6">
                <Text className="mb-1 text-xs font-medium uppercase tracking-[2px] text-gold-dark">
                    Good morning
                </Text>
                <Text className="font-serif text-3xl font-semibold leading-tight text-foreground">
                    Decode your beauty routine
                </Text>
            </View>

            {/* Daily Skin Insight */}
            <View className="mb-8">
                <DailySkinInsight />
            </View>

            {/* Trending Picks */}
            <TrendingPicks onProductClick={onProductClick} />
        </View>
    )
}
