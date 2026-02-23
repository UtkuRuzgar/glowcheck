import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Search } from 'lucide-react-native';
import { MotiView } from 'moti';
import { HomeView } from '@/components/home-view';

export default function HomeScreen() {
  const router = useRouter();

  const handleProductClick = (id: string) => {
    router.push(`/product/${id}`);
  };

  return (
    <SafeAreaView className="flex-1 bg-background">
      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>

        {/* Header Section & Search Bar */}
        <MotiView from={{ opacity: 0, translateY: -20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ type: 'timing', duration: 800 }}>
          <View className="px-5 pt-8 pb-2">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-4xl font-serif text-charcoal">GlowCheck.</Text>
              <Link href="/profile" asChild>
                <TouchableOpacity className="bg-gold h-10 w-10 rounded-full items-center justify-center shadow-sm">
                  <Text className="text-white font-serif text-lg">U</Text>
                </TouchableOpacity>
              </Link>
            </View>

            {/* Search Bar Placeholder */}
            <Link href="/search" asChild>
              <TouchableOpacity className="flex-row items-center bg-white/60 backdrop-blur-md rounded-2xl px-4 py-4 mb-4 shadow-sm border border-white/50">
                <Search color="#36454F" size={20} opacity={0.5} />
                <Text className="text-charcoal/50 ml-3 text-base font-medium">Search products, brands, or ingredients...</Text>
              </TouchableOpacity>
            </Link>
          </View>
        </MotiView>

        {/* V0 Native Components Integration */}
        <MotiView from={{ opacity: 0, translateY: 20 }} animate={{ opacity: 1, translateY: 0 }} transition={{ delay: 200, type: 'timing', duration: 800 }}>
          <HomeView onProductClick={handleProductClick} />
        </MotiView>

      </ScrollView>
    </SafeAreaView>
  );
}

