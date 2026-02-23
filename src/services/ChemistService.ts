import { AnalysisResult, Ingredient } from '../types/domain';
import ingredientsData from '../../assets/data/ingredients.json';

// Type definition for our JSON data
interface IngredientDefinition {
    inci: string;
    safetyRating: number;
    risks: string[];
    description: string;
    source: string;
    function?: string;
    skin_type_impact?: Record<string, number>;
    dermatologist_note?: string;
    tags?: string[];
}

const DATABASE: IngredientDefinition[] = ingredientsData as IngredientDefinition[];

export const ChemistService = {
    analyzeIngredients: (ingredientNames: string[], userSkinType?: string): AnalysisResult => {
        let hazardousCount = 0;
        let skinTypePenaltyTotal = 0;
        let totalSafetyRating = 0;
        let identifiedCount = 0;
        const flaggedIngredients: Ingredient[] = [];
        const allIngredientsMetadata: Ingredient[] = [];

        // Map input names to database definitions
        const details = ingredientNames.map(name => {
            const match = ChemistService.findIngredient(name);

            if (match) {
                identifiedCount++;
                totalSafetyRating += match.safetyRating;

                const ingredientObj: Ingredient = {
                    name: match.inci,
                    safetyTier: match.safetyRating >= 7 ? 'red' : match.safetyRating >= 4 ? 'yellow' : 'green',
                    description: match.description,
                    source: match.source,
                    function: match.function,
                    dermatologist_note: match.dermatologist_note,
                    tags: match.tags,
                    skin_type_impact: match.skin_type_impact
                };

                allIngredientsMetadata.push(ingredientObj);

                // Analyze Skin Type Penalties dynamically
                if (userSkinType && match.skin_type_impact) {
                    const skinScore = match.skin_type_impact[userSkinType];
                    if (skinScore && skinScore < 5) {
                        // Highly incompatible with the user's skin type (e.g. Comedogenic for Oily skin)
                        skinTypePenaltyTotal += (5 - skinScore); // Penalty weight
                    }
                }

                // General Toxicity Flagging
                if (match.safetyRating >= 4) {
                    flaggedIngredients.push(ingredientObj);
                    if (match.safetyRating >= 7) hazardousCount++;
                }

                return match;
            }
            // Populate unknown for the UI breakdown
            allIngredientsMetadata.push({
                name: name,
                safetyTier: 'green',
                description: 'Unknown ingredient. Assuming safe but untested.',
            });
            return null;
        });

        // Calculate traditional raw toxicity (1 = Safe, 10 = Toxic)
        let rawToxicity = identifiedCount > 0 ? totalSafetyRating / identifiedCount : 1;

        // Penalize for hazardous items aggressively
        if (hazardousCount > 0) {
            rawToxicity = Math.max(rawToxicity, 5 + (hazardousCount * 1.5));
        }

        // Cap at 10
        rawToxicity = Math.min(Math.round(rawToxicity), 10);

        // CRITICAL INVERSION: Convert to Health Score (10 = Perfectly Safe, 1 = Toxic)
        let healthScore = 11 - rawToxicity;

        // Apply Skin Type Penalty (if applicable)
        if (skinTypePenaltyTotal > 0) {
            // E.g., drops score by up to 3 points if highly incompatible
            healthScore -= Math.min(3, skinTypePenaltyTotal * 0.5);
        }

        // Keep bounds
        healthScore = Math.min(Math.max(Math.round(healthScore), 1), 10);

        // Generate Summary based on positive healthScore
        let safetySummary = "Looks clean!";
        if (userSkinType && skinTypePenaltyTotal > 3) safetySummary = `Warning: Highly incompatible with your ${userSkinType} skin profile!`;
        else if (healthScore <= 3) safetySummary = "High Toxicity Risk! Contains multiple hazardous chemicals.";
        else if (healthScore <= 6) safetySummary = "Moderate Risk. Contains potential allergens or irritants.";
        else if (healthScore <= 8) safetySummary = "Generally safe, but check for personal sensitivities.";

        const inferredCategory = ChemistService.inferProductCategory(ingredientNames);

        return {
            healthScore: healthScore,
            flaggedIngredients: flaggedIngredients,
            safetySummary: safetySummary,
            inferredCategory: inferredCategory,
            allIngredientsMetadata: allIngredientsMetadata
        };
    },

    inferProductCategory: (ingredients: string[]): 'moisturizer' | 'cleanser' | 'serum' | 'sunscreen' | 'makeup' | 'unknown' => {
        const lowerIngs = ingredients.map(i => i.toLowerCase());

        const cleanserKeywords = ['sulfate', 'sodium lauryl', 'sodium laureth', 'betaine', 'cocoate', 'cleanser', 'wash', 'soap'];
        const serumKeywords = ['retinol', 'niacinamide', 'acid', 'serum', 'ascorbic', 'peptide', 'drops'];
        const moisturizerKeywords = ['ceramide', 'petrolatum', 'dimethicone', 'lotion', 'butter', 'cream', 'squalane'];
        const sunscreenKeywords = ['titanium dioxide', 'zinc oxide', 'oxybenzone', 'octinoxate', 'spf'];

        const scores = { cleanser: 0, serum: 0, moisturizer: 0, sunscreen: 0 };

        lowerIngs.forEach(ing => {
            if (cleanserKeywords.some(kw => ing.includes(kw))) scores.cleanser++;
            if (serumKeywords.some(kw => ing.includes(kw))) scores.serum++;
            if (moisturizerKeywords.some(kw => ing.includes(kw))) scores.moisturizer++;
            if (sunscreenKeywords.some(kw => ing.includes(kw))) scores.sunscreen++;
        });

        let max = 0;
        let category: 'moisturizer' | 'cleanser' | 'serum' | 'sunscreen' | 'unknown' = 'unknown';

        for (const [cat, score] of Object.entries(scores)) {
            if (score > max) {
                max = score;
                category = cat as any;
            }
        }

        return category;
    },

    findIngredient: (inputName: string): IngredientDefinition | null => {
        const normalizedInput = inputName.toLowerCase().trim();

        // 1. Exact Match
        const exact = DATABASE.find(d => d.inci.toLowerCase() === normalizedInput);
        if (exact) return exact;

        // 2. Fuzzy Match (Levenshtein Distance)
        // Allow max 2 edits for short words, 3 for long
        let bestMatch: IngredientDefinition | null = null;
        let minDist = Infinity;

        for (const def of DATABASE) {
            const dist = levenshtein(normalizedInput, def.inci.toLowerCase());
            const threshold = def.inci.length > 6 ? 3 : 2;

            if (dist <= threshold && dist < minDist) {
                minDist = dist;
                bestMatch = def;
            }
        }

        return bestMatch;
    },

    cleanIngredientText: (rawText: string): string[] => {
        if (!rawText) return [];

        // 1. Remove percentages, brackets, and parenthesis contents (often translations or sub-ingredients)
        // e.g. "Water (Aqua) 10%, Glycerin" -> "Water, Glycerin"
        let cleaned = rawText.replace(/\([^)]*\)/g, ''); // Remove (.*)
        cleaned = cleaned.replace(/\[[^\]]*\]/g, ''); // Remove [.*]
        cleaned = cleaned.replace(/[0-9]+(\.[0-9]+)?\s*%/g, ''); // Remove percentages

        // 2. Split by commas or full stops
        const splitPattern = /[,.]/g;
        let ingredients = cleaned.split(splitPattern);

        // 3. Trim, lowercase, and filter clean
        return ingredients
            .map(i => i.trim().toLowerCase())
            .filter(i => i.length > 2) // Remove tiny fragments or empty strings
            // Remove common unwanted prefixes/suffixes
            .map(i => i.replace(/^(contains|may contain|active ingredient:?|inactive ingredients:?)\s*/i, ''))
            .map(i => i.replace(/\b(organic|extract|oil|juice)\b/gi, '').trim()) // Simplify names slightly for better matching
            .filter(i => i.length > 2); // Filter again after stripping
    }
};

// Simple Levenshtein implementation to avoid external deps
function levenshtein(a: string, b: string): number {
    const matrix = [];

    // increment along the first column of each row
    let i;
    for (i = 0; i <= b.length; i++) {
        matrix[i] = [i];
    }

    // increment each column in the first row
    let j;
    for (j = 0; j <= a.length; j++) {
        matrix[0][j] = j;
    }

    // Fill in the rest of the matrix
    for (i = 1; i <= b.length; i++) {
        for (j = 1; j <= a.length; j++) {
            if (b.charAt(i - 1) == a.charAt(j - 1)) {
                matrix[i][j] = matrix[i - 1][j - 1];
            } else {
                matrix[i][j] = Math.min(
                    matrix[i - 1][j - 1] + 1, // substitution
                    Math.min(
                        matrix[i][j - 1] + 1, // insertion
                        matrix[i - 1][j] + 1 // deletion
                    )
                );
            }
        }
    }

    return matrix[b.length][a.length];
}
