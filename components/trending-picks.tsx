import { View, Text, ScrollView, TouchableOpacity, Image } from "react-native";
import { Star } from "lucide-react-native";
import { LinearGradient } from "expo-linear-gradient";

interface Product {
    id: string;
    name: string;
    brand: string;
    score: number;
    image: string;
    category: string;
}

// Map mocked product data based on the real JSON
const products: Product[] = [
    {
        id: "1",
        name: "Niacinamide Glow Serum",
        brand: "Lumi Botanics",
        score: 9.2,
        image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400", // Placeholder
        category: "Serum",
    },
    {
        id: "2",
        name: "Cloud Moisturizer with Glycerin",
        brand: "Veil Beauty",
        score: 8.7,
        image: "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&q=80&w=400",
        category: "Moisturizer",
    },
    {
        id: "3",
        name: "Petal Cleanser",
        brand: "Rosea Labs",
        score: 8.9,
        image: "https://images.unsplash.com/photo-1556228578-0d85b1a4d571?auto=format&fit=crop&q=80&w=400",
        category: "Cleanser",
    },
    {
        id: "4",
        name: "Titanium Solar Shield SPF 50",
        brand: "Aurelie",
        score: 9.5,
        image: "https://images.unsplash.com/photo-1559144490-8328294fc2da?auto=format&fit=crop&q=80&w=400",
        category: "Sunscreen",
    },
    {
        id: "5",
        name: "Aloe Essence Toner",
        brand: "Lumi Botanics",
        score: 8.4,
        image: "https://images.unsplash.com/photo-1571781526291-c477eb69ddc3?auto=format&fit=crop&q=80&w=400",
        category: "Toner",
    },
    {
        id: "6",
        name: "Panthenol Revival Cream",
        brand: "Veil Beauty",
        score: 8.1,
        image: "https://images.unsplash.com/photo-1601049541289-9b1b7bf22d3b?auto=format&fit=crop&q=80&w=400",
        category: "Eye Care",
    },
];

interface TrendingPicksProps {
    onProductClick: (id: string) => void;
}

export function TrendingPicks({ onProductClick }: TrendingPicksProps) {
    return (
        <View>
            <View className="mb-4 flex-row items-end justify-between">
                <View>
                    <Text className="font-serif text-lg font-semibold text-foreground">
                        Trending Picks
                    </Text>
                    <Text className="mt-0.5 text-xs text-muted-foreground">
                        Curated for your skin profile
                    </Text>
                </View>
                <TouchableOpacity activeOpacity={0.7} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Text className="text-xs font-medium text-gold-dark">See all</Text>
                </TouchableOpacity>
            </View>

            {/* Horizontal scroll for first 3 (featured) */}
            <View className="-mx-5 mb-4">
                <ScrollView
                    horizontal
                    showsHorizontalScrollIndicator={false}
                    contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8, gap: 12 }}
                >
                    {products.slice(0, 3).map((product) => (
                        <FeaturedCard key={product.id} product={product} onClick={() => onProductClick(product.id)} />
                    ))}
                </ScrollView>
            </View>

            {/* Compact list for remaining */}
            <View className="flex-col gap-2.5">
                {products.slice(3).map((product) => (
                    <CompactCard key={product.id} product={product} onClick={() => onProductClick(product.id)} />
                ))}
            </View>
        </View>
    );
}

function FeaturedCard({
    product,
    onClick,
}: {
    product: Product;
    onClick: () => void;
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.85}
            onPress={onClick}
            className="relative shrink-0 overflow-hidden rounded-2xl bg-card"
            style={{ width: 200, height: 260 }}
        >
            <Image
                source={{ uri: product.image }}
                resizeMode="cover"
                style={{ position: 'absolute', width: '100%', height: '100%' }}
            />

            {/* Gradient Overlay using expo-linear-gradient */}
            <LinearGradient
                colors={['transparent', 'rgba(26, 26, 26, 0.1)', 'rgba(26, 26, 26, 0.7)']}
                className="absolute inset-0"
            />

            <View className="absolute inset-0 flex-col justify-between p-4">
                <View className="flex-row items-start justify-between">
                    <View className="rounded-full bg-background/80 px-2.5 py-1">
                        <Text className="text-[10px] font-medium text-foreground">
                            {product.category}
                        </Text>
                    </View>
                    <View className="flex-row items-center gap-1 rounded-full bg-gold/90 px-2 py-0.5">
                        <Star size={10} color="#1A1A1A" fill="#1A1A1A" />
                        <Text className="text-[10px] font-bold text-charcoal">{product.score}</Text>
                    </View>
                </View>

                <View>
                    <Text className="text-[10px] items-center font-medium uppercase tracking-[1px] text-cream/70 mb-0.5">
                        {product.brand}
                    </Text>
                    <Text className="font-serif text-base font-semibold text-cream">
                        {product.name}
                    </Text>
                </View>
            </View>
        </TouchableOpacity>
    );
}

function CompactCard({
    product,
    onClick,
}: {
    product: Product;
    onClick: () => void;
}) {
    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onClick}
            className="flex-row items-center gap-3.5 rounded-2xl border border-border/50 bg-card p-3 transition-colors"
        >
            <View className="h-14 w-14 shrink-0 overflow-hidden rounded-xl bg-secondary/50">
                <Image
                    source={{ uri: product.image }}
                    resizeMode="cover"
                    style={{ width: '100%', height: '100%' }}
                />
            </View>
            <View className="flex-1">
                <Text className="text-[10px] font-medium uppercase tracking-[1px] text-muted-foreground mb-0.5">
                    {product.brand}
                </Text>
                <Text className="text-sm font-medium text-foreground" numberOfLines={1}>
                    {product.name}
                </Text>
            </View>
            <View className="flex-row items-center gap-1 rounded-full bg-gold/10 px-2.5 py-1">
                <Star size={12} color="#D4AF37" fill="#D4AF37" />
                <Text className="text-xs font-semibold text-gold-dark">{product.score}</Text>
            </View>
        </TouchableOpacity>
    );
}
