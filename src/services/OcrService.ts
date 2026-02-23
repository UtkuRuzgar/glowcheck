export const OcrService = {
    simulateScan: async (): Promise<string[]> => {
        // Simulate network/processing delay
        await new Promise(resolve => setTimeout(resolve, 1500));

        const mockResults = [
            ['Water', 'Glycerin', 'Aloe Vera', 'Parabens', 'Fragrance'],
            ['Water', 'Alcohol Denat', 'Sulfates', 'Silicones', 'Methylisothiazolinone'],
            ['Shea Butter', 'Cocoa Butter', 'Vitamin E', 'Jojoba Oil'],
            ['Water', 'Niacinamide', 'Zinc PCA', 'Salicylic Acid', 'Phenoxyethanol']
        ];

        // Return a random mock list
        return mockResults[Math.floor(Math.random() * mockResults.length)];
    }
};
