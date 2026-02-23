import React from 'react';
import { View, Text, StyleSheet, Image } from 'react-native';
import { Product } from '../src/types/domain';
import { ShieldCheck, AlertTriangle } from 'lucide-react-native';
import { ChemistService } from '../src/services/ChemistService';

interface ProductCardProps {
    product: Product;
    ppiIndex: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, ppiIndex }) => {
    // Dynamic health calculation
    const analysis = ChemistService.analyzeIngredients(product.ingredients);
    const healthScore = analysis.healthScore;
    const isHighHealth = healthScore >= 8;

    return (
        <View style={styles.card}>
            {product.imageUrl && (
                <Image source={{ uri: product.imageUrl }} style={styles.image} />
            )}
            <View style={styles.infoContainer}>
                <Text style={styles.brand} numberOfLines={1}>{product.brand}</Text>
                <Text style={styles.name} numberOfLines={2}>{product.name}</Text>
                <View style={styles.statsContainer}>
                    <View style={isHighHealth ? styles.badgeHigh : styles.badgeLow}>
                        {isHighHealth ? (
                            <ShieldCheck color="#D4AF37" size={12} /> // Gold shield
                        ) : (
                            <AlertTriangle color="#F44336" size={12} /> // Red alert
                        )}
                        <Text style={isHighHealth ? styles.badgeTextHigh : styles.badgeTextLow}>
                            Health: {healthScore}
                        </Text>
                    </View>
                    <View style={styles.ppiBadge}>
                        <Text style={styles.ppiText}>PPI: {ppiIndex}</Text>
                    </View>
                </View>
                <Text style={styles.price}>${product.price.toFixed(2)}</Text>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    card: {
        width: 140,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 5,
        overflow: 'hidden',
    },
    image: {
        width: '100%',
        height: 100,
        backgroundColor: '#F5F5F5',
        resizeMode: 'cover',
    },
    infoContainer: {
        padding: 12,
    },
    brand: {
        fontSize: 10,
        color: '#9E9E9E',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
        marginBottom: 2,
    },
    name: {
        fontSize: 13,
        fontWeight: 'bold',
        color: '#212121',
        marginBottom: 8,
        height: 36,
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 10,
    },
    badgeHigh: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFFDD0', // Cream bg
        paddingHorizontal: 4,
        paddingVertical: 3,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#D4AF37', // Gold border
    },
    badgeTextHigh: {
        fontSize: 10,
        color: '#36454F', // Charcoal text
        marginLeft: 4,
        fontWeight: '800',
    },
    badgeLow: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#36454F', // Charcoal bg
        paddingHorizontal: 4,
        paddingVertical: 3,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#F44336', // Red border
    },
    badgeTextLow: {
        fontSize: 10,
        color: '#FFFDD0', // Cream text
        marginLeft: 4,
        fontWeight: '800',
    },
    ppiBadge: {
        backgroundColor: '#F3E5F5', // Light purple/premium feel bg
        paddingHorizontal: 6,
        paddingVertical: 3,
        borderRadius: 6,
    },
    ppiText: {
        fontSize: 10,
        color: '#8E24AA', // Purple text
        fontWeight: '800',
    },
    price: {
        fontSize: 15,
        fontWeight: '900',
        color: '#212121',
    },
});
