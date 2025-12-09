export type Category = 'food' | 'shopping' | 'transport' | 'other';

export interface Transaction {
    id: string;
    amount: number;
    category: Category;
    date: string; // ISO string
    note?: string;
}

export const CATEGORY_LABELS: Record<Category, string> = {
    food: '飲食',
    shopping: '購物',
    transport: '交通',
    other: '其他',
};

export const CATEGORY_EMOJIS: Record<Category, string> = {
    food: '🍜',
    shopping: '🛒',
    transport: '🚆',
    other: '📝',
};
