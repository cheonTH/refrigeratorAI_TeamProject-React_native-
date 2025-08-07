const ItemTypes = {
  INGREDIENT: 'ingredient',
};

const fridgeCategories = [
    { label: '채소', value: 'vegetable' },
    { label: '육류', value: 'meat' },
    { label: '기타', value: 'other' },
    { label: '냉동', value: 'freezer' },
];

// 백엔드와 약속된 표준 영문 key를 기반으로 이모티콘을 반환
const getCategoryEmoji = (categoryKey) => {
    switch (categoryKey) {
        case 'vegetable':
        return '🥕';
        case 'meat':
        return '🥩';
        case 'freezer':
        return '🧊';
        case 'other':
        return '🧀';
        default:
        return '📦'; 
    }
};

// 백엔드와 약속된 표준 영문 key를 기반으로 한글 표시명을 반환
const titleForDisplay = (categoryKey) => {
    switch(categoryKey) {
        case 'vegetable': return '채소';
        case 'meat': return '육류';
        case 'other': return '기타';
        case 'freezer': return '냉동';
        default: return '알 수 없는';
    }
};

export { ItemTypes, getCategoryEmoji, titleForDisplay, fridgeCategories };