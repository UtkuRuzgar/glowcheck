import { useLocalSearchParams } from 'expo-router';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useState } from 'react';
import { PPIGauge } from '@/components/PPIGauge';
import { MarketService } from '@/src/services/MarketService';
import { ChemistService } from '@/src/services/ChemistService';
import { Product, Ingredient } from '@/src/types/domain';
import { Info, Activity, ShieldAlert, ShieldCheck } from 'lucide-react-native';
import { useAppStore } from '@/src/store/useAppStore';

export default function ProductDetailScreen() {
    const { id } = useLocalSearchParams();
    const { skinIdentity } = useAppStore();

    // In a real app we would fetch the product from a global store/API by ID.
    // For now we simulate an interesting product matching our DB.
    const product: Product = {
        id: id as string,
        name: 'Simulated Luxury Cream',
        brand: 'GlowCheck Labs',
        price: 45,
        rating: 4.2,
        ingredients: ['Water', 'Glycerin', 'Niacinamide', 'Isopropyl Myristate', 'Fragrance', 'Phenoxyethanol'],
        category: 'moisturizer'
    };

    const selectedSkinType = skinIdentity || 'Normal';
    const [expandedIngredient, setExpandedIngredient] = useState<string | null>(null);

    // Dynamic analysis based on selected skin type
    const analysis = ChemistService.analyzeIngredients(product.ingredients, selectedSkinType);
    const ppi = MarketService.calculatePPI(product, analysis.healthScore);

    const renderIngredientChip = (ing: Ingredient) => {
        const isExpanded = expandedIngredient === ing.name;

        // Flag based on safetyTier OR poor skin compatibility
        const poorSkinCompatibility = ing.skin_type_impact && selectedSkinType !== 'Normal' && ing.skin_type_impact[selectedSkinType] < 5;

        const isDangerous = ing.safetyTier === 'red' || poorSkinCompatibility;
        const isWarning = ing.safetyTier === 'yellow';

        let badgeBg = 'bg-[#FFFDD0]'; // Cream
        let badgeBorder = 'border-[#D4AF37]'; // Gold
        let nameColor = 'text-[#36454F]'; // Charcoal

        if (isDangerous) {
            badgeBg = 'bg-[#36454F]'; // Charcoal
            badgeBorder = 'border-[#F44336]'; // Red
            nameColor = 'text-[#FFFDD0]'; // Cream
        } else if (isWarning) {
            badgeBg = 'bg-[#FFF8E1]'; // Lighter yellow
            badgeBorder = 'border-[#FFC107]'; // Amber
        }

        return (
            <TouchableOpacity
                key={ing.name}
                className={`border rounded-xl p-3 mb-3 ${badgeBg} ${badgeBorder} shadow-sm`}
                activeOpacity={0.7}
                onPress={() => setExpandedIngredient(isExpanded ? null : ing.name)}
            >
                <View className="flex-row justify-between items-center">
                    <View className="flex-row items-center flex-1 pr-2">
                        {isDangerous ? (
                            <ShieldAlert color="#F44336" size={16} />
                        ) : isWarning ? (
                            <Activity color="#FFC107" size={16} />
                        ) : (
                            <ShieldCheck color="#D4AF37" size={16} />
                        )}
                        <Text className={`font-bold ml-2 text-base ${nameColor} flex-shrink truncate`}>{ing.name}</Text>
                    </View>
                    {ing.function && (
                        <Text className="text-xs text-[#D4AF37] font-semibold italic">{ing.function}</Text>
                    )}
                </View>

                {isExpanded && (
                    <View className="mt-3 pt-3 border-t border-gray-200/50">
                        {ing.dermatologist_note && (
                            <View className="flex-row mb-2">
                                <Info color="#9E9E9E" size={14} className="mt-1" />
                                <Text className={`ml-2 text-sm leading-5 flex-1 ${isDangerous ? 'text-gray-300' : 'text-gray-600'}`}>
                                    <Text className="font-semibold">Derm Note: </Text>
                                    {ing.dermatologist_note}
                                </Text>
                            </View>
                        )}

                        {/* Display Skin Type Impact if it drops score below 5 */}
                        {ing.skin_type_impact && selectedSkinType !== 'Normal' && (
                            <View className={`p-3 rounded-lg mt-2 mb-1 ${poorSkinCompatibility ? 'bg-[#F44336]/20 border border-[#F44336]' : 'bg-white/20'}`}>
                                <Text className={`text-xs font-bold mb-1 ${isDangerous ? 'text-white' : 'text-[#36454F]'}`}>
                                    Impact on {selectedSkinType} Skin:
                                </Text>
                                <Text className={`text-sm ${isDangerous ? 'text-gray-100' : 'text-gray-600'}`}>
                                    Compatability Score: {ing.skin_type_impact[selectedSkinType]}/10
                                    {poorSkinCompatibility ? ' (Warning: Strongly Incompatible)' : ' (Compatible)'}
                                </Text>
                            </View>
                        )}

                        {/* Tags */}
                        {ing.tags && ing.tags.length > 0 && (
                            <View className="flex-row flex-wrap mt-2">
                                {ing.tags.map(tag => (
                                    <View key={tag} className="bg-black/5 px-2 py-1 rounded border border-black/10 mr-1 mb-1">
                                        <Text className={`text-[10px] font-medium uppercase tracking-wider ${isDangerous ? 'text-gray-300' : 'text-gray-500'}`}>{tag}</Text>
                                    </View>
                                ))}
                            </View>
                        )}
                    </View>
                )}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView className="flex-1 bg-[#FDFBF7]">
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Header Information */}
                <View className="px-5 pt-6 pb-4">
                    <Text className="text-sm text-[#9E9E9E] font-semibold tracking-widest uppercase mb-1">{product.brand}</Text>
                    <Text className="text-3xl font-extrabold text-[#36454F] leading-tight">{product.name}</Text>
                </View>

                {/* Dashboard Metrics */}
                <View className="px-5 mb-8">
                    <View className="bg-white rounded-3xl p-5 shadow-sm border border-gray-100 items-center">
                        <Text className="text-lg font-bold text-[#36454F] mb-4">Value & Health Analysis</Text>
                        <PPIGauge score={ppi.score} color={ppi.color} category={ppi.category} />
                        <Text className="text-center text-gray-500 mt-4 italic font-medium px-4">{ppi.summary}</Text>

                        <View className="flex-row justify-between w-full mt-6 pt-6 border-t border-gray-100">
                            <View className="items-center flex-1">
                                <Text className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Price</Text>
                                <Text className="text-xl font-black text-[#36454F] mt-1">${product.price}</Text>
                            </View>
                            <View className="items-center flex-1 border-l border-r border-gray-100">
                                <Text className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Health Score</Text>
                                <Text className="text-xl font-black text-[#D4AF37] mt-1">{analysis.healthScore}/10</Text>
                            </View>
                            <View className="items-center flex-1">
                                <Text className="text-xs text-gray-400 font-semibold uppercase tracking-wider">Rating</Text>
                                <Text className="text-xl font-black text-[#36454F] mt-1">{product.rating}</Text>
                            </View>
                        </View>
                    </View>
                </View>

                {/* Scientific Safety Breakdown */}
                <View className="px-5">
                    <Text className="text-xl font-bold text-[#36454F] mb-2">Scientific Safety Breakdown</Text>

                    {selectedSkinType !== 'Normal' && (
                        <Text className="text-sm text-[#36454F]/60 mb-3 italic">
                            Analysis tailored for <Text className="font-bold text-[#D4AF37]">{selectedSkinType}</Text> skin.
                        </Text>
                    )}

                    <View className={`p-4 rounded-2xl mb-4 border ${analysis.healthScore < 5 ? 'bg-red-50 border-red-100' : 'bg-[#FFFDD0] border-[#D4AF37]/30'}`}>
                        <Text className={`font-semibold leading-5 ${analysis.healthScore < 5 ? 'text-red-700' : 'text-[#36454F]'}`}>
                            {analysis.safetySummary}
                        </Text>
                    </View>

                    <View className="mt-2">
                        {analysis.allIngredientsMetadata.map(renderIngredientChip)}
                    </View>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
