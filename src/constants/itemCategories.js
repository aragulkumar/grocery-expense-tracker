// Item → Category Mapping
export const CATEGORIES = [
    'Food and Grocery',
    'Fitness',
    'Transport',
    'Commute',
    'Entertainment',
    'Shopping',
    'Bills',
    'Medical',
    'Education',
    'Grooming',
    'Travel',
    'Other',
];

const FITNESS_ITEMS = [
    'apple', 'banana', 'mango', 'orange', 'grapes', 'watermelon', 'papaya',
    'pineapple', 'guava', 'pomegranate', 'kiwi', 'strawberry', 'blueberry',
    'cherry', 'lemon', 'lime', 'coconut', 'avocado', 'pear', 'peach',
    'plum', 'fig', 'dates', 'raisin', 'tomato', 'carrot', 'cucumber',
    'capsicum', 'broccoli', 'spinach', 'lettuce', 'cabbage', 'cauliflower',
    'potato', 'sweet potato', 'onion', 'garlic', 'ginger', 'beetroot',
    'radish', 'mushroom', 'peas', 'beans', 'corn', 'ladies finger', 'okra',
    'drumstick', 'ash gourd', 'bottle gourd', 'ridge gourd', 'bitter gourd',
    'snake gourd', 'cluster beans', 'raw banana', 'raw mango', 'plantain',
    'gym', 'protein', 'whey', 'multivitamin', 'supplement',
];

const TRANSPORT_ITEMS = [
    'petrol', 'diesel', 'fuel', 'gas', 'uber', 'ola', 'rapido', 'cab',
    'auto', 'bus', 'metro', 'train', 'ticket',
];

const COMMUTE_ITEMS = [
    'monthly pass', 'bus pass', 'metro card', 'transit',
];

const ENTERTAINMENT_ITEMS = [
    'netflix', 'amazon prime', 'hotstar', 'disney', 'youtube', 'spotify',
    'movie', 'cinema', 'theatre', 'concert', 'game', 'gaming', 'ps5', 'xbox',
];

const SHOPPING_ITEMS = [
    'clothes', 'shirt', 'pants', 'jeans', 'dress', 'shoes', 'sandals',
    'bag', 'watch', 'jewellery', 'accessories', 'flipkart', 'amazon', 'meesho',
];

const BILLS_ITEMS = [
    'electricity', 'water bill', 'internet', 'wifi', 'broadband', 'mobile recharge',
    'phone bill', 'dth', 'insurance', 'emi', 'rent', 'maintenance',
];

const MEDICAL_ITEMS = [
    'medicine', 'tablet', 'capsule', 'syrup', 'doctor', 'hospital', 'clinic',
    'pharmacy', 'medical', 'health', 'dental', 'eye', 'blood test', 'scan',
];

const EDUCATION_ITEMS = [
    'book', 'notebook', 'pen', 'pencil', 'stationery', 'course', 'tuition',
    'school', 'college', 'exam fee', 'coaching',
];

const GROOMING_ITEMS = [
    'haircut', 'salon', 'barber', 'shampoo', 'conditioner', 'face wash',
    'moisturizer', 'sunscreen', 'lotion', 'perfume', 'deodorant', 'razor',
    'wax', 'threading', 'manicure', 'pedicure',
];

const TRAVEL_ITEMS = [
    'flight', 'hotel', 'resort', 'holiday', 'trip', 'tour', 'visa',
    'passport', 'luggage', 'travel insurance',
];

export function getCategoryForItem(itemName) {
    if (!itemName) return '';
    const lower = itemName.toLowerCase().trim();

    if (FITNESS_ITEMS.some(k => lower.includes(k))) return 'Fitness';
    if (TRANSPORT_ITEMS.some(k => lower.includes(k))) return 'Transport';
    if (COMMUTE_ITEMS.some(k => lower.includes(k))) return 'Commute';
    if (ENTERTAINMENT_ITEMS.some(k => lower.includes(k))) return 'Entertainment';
    if (SHOPPING_ITEMS.some(k => lower.includes(k))) return 'Shopping';
    if (BILLS_ITEMS.some(k => lower.includes(k))) return 'Bills';
    if (MEDICAL_ITEMS.some(k => lower.includes(k))) return 'Medical';
    if (EDUCATION_ITEMS.some(k => lower.includes(k))) return 'Education';
    if (GROOMING_ITEMS.some(k => lower.includes(k))) return 'Grooming';
    if (TRAVEL_ITEMS.some(k => lower.includes(k))) return 'Travel';

    return 'Food and Grocery';
}
