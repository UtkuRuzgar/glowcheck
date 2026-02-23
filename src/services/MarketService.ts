import { Product } from '../types/domain';
import { productsData } from '../../assets/data/products';
import { ChemistService } from './ChemistService';

export interface PPIAnalysis {
    score: number;
    category: 'Rubbish' | 'Fair' | 'Good Value' | 'Great Value' | 'Elite Deal';
    color: string;
    summary: string;
    ppiIndex: number;
}

export interface BarcodeResult {
    found: boolean;
    productName?: string;
    ingredientsText?: string;
}

export const MarketService = {
    calculatePPI: (product: Product, healthScore: number): PPIAnalysis => {
        // PPI Formula: (User Rating * 0.7 + Health Score * 0.3) / Normalized Price
        // Health Score: 1-10 (10 is Perfectly Safe).
        // Penalty: If healthScore is low (<4), the maximum possible PPI Category is capped.

        const safetyFactor = healthScore;
        const numerator = (product.rating * 0.7) + (safetyFactor * 0.3);

        // Price normalization: For demo, usage raw price, but guard against 0.
        const denominator = Math.max(1, product.price / 10); // Divide by 10 to scale typical prices ($10-$50) into a 0-2 range.

        let score = parseFloat((numerator / denominator).toFixed(2));

        // CRITICAL UPDATE: Low Health Penalty
        // If the product is highly toxic (Health Score < 4), it simply cannot be a "Good Value" regardless of price.
        if (healthScore < 4) {
            score = Math.min(score, 0.4); // Force into 'Rubbish' territory
        }

        let category: PPIAnalysis['category'];
        let color: string;
        let summary: string;

        if (score < 0.5) {
            category = 'Rubbish';
            color = '#F44336'; // Red
            if (healthScore < 4) {
                summary = 'High toxicity detected. Not recommended at any price.';
            } else {
                summary = 'Price is too high for the quality offered.';
            }
        } else if (score < 0.8) {
            category = 'Fair';
            color = '#FFC107'; // Amber
            summary = 'Decent product, but maybe slightly overpriced.';
        } else if (score < 1.2) {
            category = 'Good Value';
            color = '#CDDC39'; // Lime
            summary = 'Solid choice. Price matches performance.';
        } else if (score < 1.5) {
            category = 'Great Value';
            color = '#4CAF50'; // Green
            summary = 'Excellent bang for your buck!';
        } else {
            category = 'Elite Deal';
            color = '#FFD700'; // Gold
            summary = 'Rare find! Top tier quality at a steal.';
        }

        const ppiIndex = Math.min(100, Math.max(0, Math.round((score / 1.5) * 100)));

        return { score, category, color, summary, ppiIndex };
    },

    calculateManualPPI: (price: number, healthScore: number): PPIAnalysis => {
        // Since we don't have user ratings for custom scanned products, we assume a default fair rating (e.g., 3.5 / 5)
        const defaultRating = 3.5;
        const fakeProduct: Omit<Product, 'category'> & { category: string } = {
            id: 'manual', name: 'Manual Scan', brand: 'Unknown',
            price, rating: defaultRating, ingredients: [], category: 'unknown'
        };
        return MarketService.calculatePPI(fakeProduct as Product, healthScore);
    },

    getAlternatives: (category: string): Product[] => {
        const matches = productsData.filter(p => p.category === category);

        const alternatives = matches.map(p => {
            const analysis = ChemistService.analyzeIngredients(p.ingredients);
            const ppi = MarketService.calculatePPI(p, analysis.healthScore);
            return { product: p, analysis, ppi };
        });

        // Filter valid alternatives: Health Score >= 8 and PPI >= 75
        return alternatives
            .filter(item => item.analysis.healthScore >= 8 && item.ppi.ppiIndex >= 75)
            .sort((a, b) => b.ppi.ppiIndex - a.ppi.ppiIndex)
            .map(item => item.product);
    },

    fetchProductByBarcode: async (barcode: string): Promise<BarcodeResult> => {
        try {
            const response = await fetch(`https://world.openbeautyfacts.org/api/v0/product/${barcode}.json`);
            const data = await response.json();

            if (data.status === 1 && data.product) {
                return {
                    found: true,
                    productName: data.product.product_name || 'Unknown Product',
                    ingredientsText: data.product.ingredients_text || '' // Could be empty if not scanned yet
                };
            }

            return { found: false };
        } catch (error) {
            console.error('Error fetching barcode:', error);
            return { found: false };
        }
    },

    searchOpenBeautyFacts: async (query: string): Promise<Product[]> => {
        try {
            const url = `https://world.openbeautyfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&search_simple=1&action=process&json=1&page_size=5`;
            const response = await fetch(url);
            const data = await response.json();

            if (data.products && Array.isArray(data.products)) {
                return data.products.map((p: any) => ({
                    id: p._id || Math.random().toString(),
                    name: p.product_name || 'Unknown Product',
                    brand: p.brands ? p.brands.split(',')[0] : 'Unknown Brand',
                    price: 25, // Mock price for external API results
                    rating: 3.5,
                    category: 'unknown' as const,
                    ingredients: p.ingredients_text ? ChemistService.cleanIngredientText(p.ingredients_text) : []
                }));
            }
            return [];
        } catch (error) {
            console.error('Error searching Open Beauty Facts:', error);
            return [];
        }
    }
};
