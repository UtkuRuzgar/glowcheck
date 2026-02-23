export type SafetyTier = 'green' | 'yellow' | 'red';

export type SkinType = 'Dry' | 'Oily' | 'Sensitive' | 'Acne-Prone' | 'Normal';

export interface Ingredient {
    name: string;
    safetyTier: SafetyTier;
    description: string;
    source?: string;
    function?: string;
    dermatologist_note?: string;
    tags?: string[];
    skin_type_impact?: Record<string, number>;
}

export interface Product {
    id: string;
    name: string;
    brand: string;
    price: number;
    rating: number; // 0-5
    ingredients: string[];
    imageUrl?: string;
    category: 'moisturizer' | 'cleanser' | 'serum' | 'sunscreen' | 'makeup';
}

export interface AnalysisResult {
    healthScore: number; // 1-10 (10 = Perfectly Safe)
    flaggedIngredients: Ingredient[];
    safetySummary: string;
    inferredCategory?: 'moisturizer' | 'cleanser' | 'serum' | 'sunscreen' | 'makeup' | 'unknown';
    allIngredientsMetadata: Ingredient[]; // Carry all metadata for the UI Breakdown
}
