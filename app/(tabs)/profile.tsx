import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAppStore } from '@/src/store/useAppStore';
import { ChevronRight, Bell, Shield, Palette, CircleHelp, LogOut, Clock } from 'lucide-react-native';
import { MotiView } from 'moti';

export default function ProfileScreen() {
    const { skinIdentity, scanHistory, totalToxicityAvoided, totalMoneySaved } = useAppStore();

    // Map stats dynamically based on actual user data
    const STATS = [
        { label: "Products", value: scanHistory.length.toString() },
        { label: "Toxicity Avoided", value: totalToxicityAvoided().toString() },
        { label: "Streak", value: "1d" },
    ];

    const MENU_ITEMS = [
        { label: "Notifications", icon: Bell },
        { label: "Skin Profile", icon: Shield },
        { label: "Appearance", icon: Palette },
        { label: "Help & Support", icon: CircleHelp },
    ];

    return (
        <SafeAreaView className="flex-1 bg-background">
            <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

                {/* Header */}
                <MotiView from={{ opacity: 0, translateY: -20 }} animate={{ opacity: 1, translateY: 0 }} className="px-5 pt-8 pb-6">
                    <View className="mb-2">
                        <Text className="font-serif text-3xl font-semibold text-foreground">
                            Profile
                        </Text>
                    </View>
                </MotiView>

                <MotiView from={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 100 }} className="px-5">

                    {/* Avatar card */}
                    <TouchableOpacity activeOpacity={0.7} className="mb-6 flex-row items-center gap-4 rounded-2xl border border-border/50 bg-card p-4">
                        <View className="flex h-14 w-14 items-center justify-center rounded-full bg-gold/15">
                            <Text className="font-serif text-xl font-bold text-gold-dark">U</Text>
                        </View>
                        <View className="flex-1">
                            <Text className="text-base font-semibold text-foreground">User Profile</Text>
                            <Text className="text-xs text-muted-foreground">{skinIdentity}</Text>
                        </View>
                        <ChevronRight color="#71717A" size={16} />
                    </TouchableOpacity>

                    {/* Skin summary */}
                    <View className="mb-6 flex-row justify-between">
                        {STATS.map((stat, index) => (
                            <View
                                key={stat.label}
                                className="flex-col items-center justify-center rounded-2xl border border-border/50 bg-card py-4 w-[31%]"
                            >
                                <Text className="font-serif text-lg font-bold text-foreground">{stat.value}</Text>
                                <Text className="mt-0.5 text-[10px] text-center font-medium uppercase tracking-[1px] text-muted-foreground">
                                    {stat.label}
                                </Text>
                            </View>
                        ))}
                    </View>

                    {/* Menu */}
                    <View className="flex-col rounded-2xl border border-border/50 bg-card mb-4 overflow-hidden">
                        {MENU_ITEMS.map(({ label, icon: Icon }, i) => (
                            <TouchableOpacity
                                key={label}
                                activeOpacity={0.7}
                                className={`flex-row items-center px-4 py-3.5 ${i > 0 ? "border-t border-border/50" : ""
                                    }`}
                            >
                                <View className="flex h-8 w-8 items-center justify-center rounded-lg bg-secondary mr-3.5">
                                    <Icon color="#71717A" size={16} />
                                </View>
                                <Text className="flex-1 text-sm font-medium text-foreground">{label}</Text>
                                <ChevronRight color="#71717A" size={16} opacity={0.5} />
                            </TouchableOpacity>
                        ))}
                    </View>

                    {/* Scan History Compact Log */}
                    {scanHistory.length > 0 && (
                        <View className="mb-4">
                            <Text className="text-xs font-medium uppercase tracking-[1px] text-muted-foreground mb-2 mt-4 ml-1">Recent Scans</Text>
                            <View className="flex-col rounded-2xl border border-border/50 bg-card overflow-hidden">
                                {scanHistory.slice(0, 3).map((item, idx) => (
                                    <View key={idx} className={`flex-row items-center px-4 py-3 ${idx > 0 ? "border-t border-border/50" : ""}`}>
                                        <Clock color="#71717A" size={14} opacity={0.5} />
                                        <View className="flex-1 ml-3">
                                            <Text className="text-sm font-medium text-foreground" numberOfLines={1}>{item.product.name}</Text>
                                            <Text className="text-[10px] text-muted-foreground mt-0.5">{item.date}</Text>
                                        </View>
                                        <View className={`px-2 py-1 rounded-md ${item.healthScore >= 8 ? 'bg-gold/20' : 'bg-red-500/10'}`}>
                                            <Text className={`text-[10px] font-bold ${item.healthScore >= 8 ? 'text-gold-dark' : 'text-red-500'}`}>
                                                {item.healthScore}/10
                                            </Text>
                                        </View>
                                    </View>
                                ))}
                            </View>
                        </View>
                    )}

                    {/* Sign Out Button */}
                    <TouchableOpacity activeOpacity={0.7} className="mt-2 mb-10 flex-row items-center justify-center rounded-2xl border border-red-500/20 bg-card py-3.5">
                        <LogOut color="#EF4444" size={16} />
                        <Text className="text-sm font-medium text-red-500 ml-2">Sign Out</Text>
                    </TouchableOpacity>

                </MotiView>
            </ScrollView>
        </SafeAreaView>
    );
}
