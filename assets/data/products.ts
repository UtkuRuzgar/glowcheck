import { Product } from '../../src/types/domain';

export const productsData: Product[] = [
    {
        id: 'p1',
        name: 'Gentle Hydrating Cleanser',
        brand: 'PureGlow',
        price: 15.99,
        rating: 4.8,
        ingredients: ['Water', 'Glycerin', 'Aloe Barbadensis Leaf Juice', 'Panthenol'],
        category: 'cleanser',
        imageUrl: 'https://via.placeholder.com/150/e0f7fa/006064?text=Cleanser'
    },
    {
        id: 'p2',
        name: 'Harsh Foaming Wash',
        brand: 'AcneBlast',
        price: 8.99,
        rating: 3.2,
        ingredients: ['Water', 'Sodium Lauryl Sulfate', 'Alcohol Denat', 'Fragrance', 'Methylisothiazolinone'],
        category: 'cleanser',
        imageUrl: 'https://via.placeholder.com/150/ffebee/b71c1c?text=Harsh+Wash'
    },
    {
        id: 'p3',
        name: 'Daily Barrier Cream',
        brand: 'DermaSafe',
        price: 22.50,
        rating: 4.9,
        ingredients: ['Water', 'Glycerin', 'Niacinamide', 'Ceramides', 'Panthenol'],
        category: 'moisturizer',
        imageUrl: 'https://via.placeholder.com/150/f1f8e9/33691e?text=Barrier+Cream'
    },
    {
        id: 'p4',
        name: 'Luxury Scented Lotion',
        brand: 'Gilded',
        price: 85.00,
        rating: 4.5,
        ingredients: ['Water', 'Petrolatum', 'Fragrance', 'Parfum', 'Propylparaben', 'Butylparaben'],
        category: 'moisturizer',
        imageUrl: 'https://via.placeholder.com/150/fff8e1/ff6f00?text=Luxury+Lotion'
    },
    {
        id: 'p5',
        name: 'Niacinamide Repair Serum',
        brand: 'SkinScience',
        price: 18.00,
        rating: 4.7,
        ingredients: ['Water', 'Niacinamide', 'Zinc PCA', 'Glycerin'],
        category: 'serum',
        imageUrl: 'https://via.placeholder.com/150/ede7f6/4a148c?text=Repair+Serum'
    },
    {
        id: 'p6',
        name: 'Anti-Aging Miracle Drops',
        brand: 'YouthFountain',
        price: 45.00,
        rating: 4.1,
        ingredients: ['Water', 'Retinol', 'BHT', 'Imidazolidinyl Urea', 'Fragrance'],
        category: 'serum',
        imageUrl: 'https://via.placeholder.com/150/fce4ec/880e4f?text=Miracle+Drops'
    }
];
