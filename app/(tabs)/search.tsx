import { View, Text, TextInput, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search as SearchIcon, X, Clock, TrendingUp, ChevronRight } from 'lucide-react-native';
import { productsData } from '@/assets/data/products';
import { ProductCard } from '@/components/ProductCard';
import { ChemistService } from '@/src/services/ChemistService';
import { MarketService } from '@/src/services/MarketService';
import { Product } from '@/src/types/domain';
import { MotiView } from 'moti';

const SUGGESTIONS = [
    "Hyaluronic Acid",
    "Retinol",
    "Vitamin C",
    "Niacinamide",
    "Ceramides",
    "SPF 50",
    "Peptides",
    "AHA / BHA",
];

const RECENT_SEARCHES = [
    "CeraVe Moisturizing Cream",
    "The Ordinary Niacinamide",
    "Drunk Elephant Protini",
];

const TRENDING_NOW = [
    { name: "Slugging", tag: "Technique" },
    { name: "Bakuchiol", tag: "Ingredient" },
    { name: "Glass Skin", tag: "Trend" },
];

export default function SearchScreen() {
    const [query, setQuery] = useState('');
    const [isSearching, setIsSearching] = useState(false);
    const [localResults, setLocalResults] = useState<Product[]>([]);
    const [apiResults, setApiResults] = useState<Product[]>([]);
    const [hasSearched, setHasSearched] = useState(false);
    const [focused, setFocused] = useState(false);

    const handleType = (text: string) => {
        setQuery(text);
        if (text.length === 0) {
            setHasSearched(false);
        }
    };

    const executeSearch = async (text: string) => {
        setQuery(text);
        setHasSearched(true);
        if (text.length < 2) {
            setLocalResults([]);
            setApiResults([]);
            return;
        }

        setIsSearching(true);
        const lowerQuery = text.toLowerCase();

        // Match and sort: exact matches first
        let matches = productsData.filter(p =>
            p.name.toLowerCase().includes(lowerQuery) ||
            p.brand.toLowerCase().includes(lowerQuery) ||
            p.ingredients.some(i => i.toLowerCase().includes(lowerQuery))
        );

        matches.sort((a, b) => {
            const aExact = a.name.toLowerCase() === lowerQuery ? 1 : 0;
            const bExact = b.name.toLowerCase() === lowerQuery ? 1 : 0;
            return bExact - aExact;
        });

        setLocalResults(matches);
        const external = await MarketService.searchOpenBeautyFacts(text);
        setApiResults(external);
        setIsSearching(false);
    };

    const clearSearch = () => {
        setQuery('');
        setLocalResults([]);
        setApiResults([]);
        setHasSearched(false);
    };

    const renderProductLayout = (product: Product, index: number) => {
        const analysis = ChemistService.analyzeIngredients(product.ingredients);
        const ppi = MarketService.calculatePPI(product, analysis.healthScore);

        return (
            <MotiView
                key={product.id}
                from={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ type: 'timing', delay: index * 100 }}
                style={{ width: '48%', marginBottom: 16 }}
            >
                <ProductCard product={product} ppiIndex={ppi.ppiIndex} />
            </MotiView>
        );
    };

    const fallbackProducts = [...productsData]
        .filter(p => ChemistService.analyzeIngredients(p.ingredients).healthScore >= 9)
        .slice(0, 4);

    return (
        <SafeAreaView className="flex-1 bg-background">
            <View className="px-5 pt-6 pb-2">
                {/* Title */}
                <View className="mb-5">
                    <Text className="font-serif text-3xl font-semibold text-foreground">
                        Discover
                    </Text>
                </View>

                {/* Search Input */}
                <View
                    className={`relative rounded-2xl border transition-all ${focused
                            ? "border-gold/50 bg-card shadow-lg"
                            : "border-border/50 bg-secondary/60"
                        }`}
                >
                    <View className="flex-row items-center px-4 py-3.5">
                        <SearchIcon color="#71717A" size={18} />
                        <TextInput
                            className="flex-1 ml-2.5 text-sm text-foreground font-medium"
                            placeholder="Search products or ingredients..."
                            placeholderTextColor="#71717A80"
                            value={query}
                            onChangeText={handleType}
                            onSubmitEditing={() => executeSearch(query)}
                            onFocus={() => setFocused(true)}
                            onBlur={() => setFocused(false)}
                            autoCapitalize="none"
                            returnKeyType="search"
                        />
                        {query.length > 0 && (
                            <TouchableOpacity
                                onPress={clearSearch}
                                className="h-6 w-6 ml-2 items-center justify-center rounded-full bg-muted"
                                activeOpacity={0.7}
                            >
                                <X color="#71717A" size={12} />
                            </TouchableOpacity>
                        )}
                    </View>
                </View>
            </View>

            <ScrollView className="flex-1 px-5" showsVerticalScrollIndicator={false}>
                {!hasSearched ? (
                    <MotiView from={{ opacity: 0 }} animate={{ opacity: 1 }} className="pb-10">

                        {/* Trending Now */}
                        <View className="mt-7">
                            <View className="mb-3 flex-row items-center">
                                <TrendingUp color="#B8860B" size={14} />
                                <Text className="ml-1.5 text-[11px] font-medium uppercase tracking-[1px] text-muted-foreground">
                                    Trending Now
                                </Text>
                            </View>
                            <View className="flex-col gap-1">
                                {TRENDING_NOW.map((item, i) => (
                                    <TouchableOpacity
                                        key={item.name}
                                        onPress={() => executeSearch(item.name)}
                                        activeOpacity={0.7}
                                        className="flex-row items-center justify-between rounded-xl px-3.5 py-3 bg-card mb-1"
                                    >
                                        <View className="flex-row items-center">
                                            <View className="h-7 w-7 items-center justify-center rounded-full bg-gold/10">
                                                <Text className="text-xs font-semibold text-gold-dark">{i + 1}</Text>
                                            </View>
                                            <Text className="ml-3 text-sm font-medium text-foreground">{item.name}</Text>
                                        </View>
                                        <View className="rounded-full bg-secondary px-2.5 py-0.5">
                                            <Text className="text-[10px] font-medium text-muted-foreground">{item.tag}</Text>
                                        </View>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Popular Ingredients */}
                        <View className="mt-7">
                            <Text className="mb-3 text-[11px] font-medium uppercase tracking-[1px] text-muted-foreground">
                                Popular Ingredients
                            </Text>
                            <View className="flex-row flex-wrap gap-2 pt-1">
                                {SUGGESTIONS.map((tag) => (
                                    <TouchableOpacity
                                        key={tag}
                                        onPress={() => executeSearch(tag)}
                                        activeOpacity={0.7}
                                        className="rounded-full border border-border/50 bg-card px-3.5 py-2 mr-2 mb-2"
                                    >
                                        <Text className="text-xs font-medium text-foreground">{tag}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        {/* Recent Searches */}
                        <View className="mt-7">
                            <View className="mb-3 flex-row items-center justify-between">
                                <Text className="text-[11px] font-medium uppercase tracking-[1px] text-muted-foreground">
                                    Recent Searches
                                </Text>
                                <TouchableOpacity activeOpacity={0.7}>
                                    <Text className="text-[11px] font-medium text-gold-dark">Clear</Text>
                                </TouchableOpacity>
                            </View>
                            <View className="flex-col gap-0.5">
                                {RECENT_SEARCHES.map((item) => (
                                    <TouchableOpacity
                                        key={item}
                                        onPress={() => executeSearch(item)}
                                        activeOpacity={0.7}
                                        className="flex-row items-center rounded-xl px-3.5 py-3 mb-1 bg-transparent"
                                    >
                                        <Clock color="#71717A" size={14} opacity={0.5} />
                                        <Text className="ml-3 text-sm text-foreground font-medium">{item}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>
                    </MotiView>
                ) : (
                    <View className="mt-4 pb-10">
                        {isSearching && (
                            <View className="items-center justify-center py-10">
                                <ActivityIndicator size="large" color="#D4AF37" />
                                <Text className="text-gold-dark mt-4 font-serif text-lg">Cross-referencing databases...</Text>
                            </View>
                        )}

                        {!isSearching && localResults.length === 0 && apiResults.length === 0 && (
                            <MotiView from={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-6">
                                <Text className="text-foreground text-xl font-serif text-center mb-2">No exact matches found.</Text>
                                <Text className="text-muted-foreground text-center mb-8">We couldn't find that, but you might love these clean alternatives...</Text>
                                <View className="flex-row flex-wrap justify-between">
                                    {fallbackProducts.map((p, i) => renderProductLayout(p, i))}
                                </View>
                            </MotiView>
                        )}

                        {localResults.length > 0 && (
                            <View className="mb-8">
                                <Text className="text-xl font-serif text-foreground mb-4 shadow-sm">GlowCheck Verified</Text>
                                <View className="flex-row flex-wrap justify-between">
                                    {localResults.map((p, i) => renderProductLayout(p, i))}
                                </View>
                            </View>
                        )}

                        {apiResults.length > 0 && (
                            <View>
                                <Text className="text-xl font-serif text-foreground mb-1">Global Database</Text>
                                <Text className="text-sm font-medium text-gold-dark mb-4">Powered by Open Beauty Facts</Text>
                                <View className="flex-row flex-wrap justify-between">
                                    {apiResults.map((p, i) => renderProductLayout(p, i))}
                                </View>
                            </View>
                        )}
                    </View>
                )}
            </ScrollView>
        </SafeAreaView>
    );
}

