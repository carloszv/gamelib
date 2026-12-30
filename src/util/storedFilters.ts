import { DEFAULT_PLATFORMS } from '@/util/constants';

export interface Filters {
    searchQuery: string;
    selectedPlatforms: string[];
    selectedFriends: string[];
    showCompleted: boolean;
    showNotCompleted: boolean;
    showMasterpiece: boolean;
}

const DEFAULT_FILTERS: Filters = {
    searchQuery: '',
    selectedPlatforms: DEFAULT_PLATFORMS,
    selectedFriends: [],
    showCompleted: true,
    showNotCompleted: true,
    showMasterpiece: false,
};

const listeners = new Set<() => void>();
let currentFilters: Filters | null = null;

const readList = (key: string, fallback: string[]): string[] => {
    const stored = localStorage.getItem(key);
    return stored ? JSON.parse(stored) : fallback;
};

const readFilters = (): Filters => ({
    searchQuery: localStorage.getItem('searchQuery') || DEFAULT_FILTERS.searchQuery,
    selectedPlatforms: readList('selectedPlatforms', DEFAULT_FILTERS.selectedPlatforms),
    selectedFriends: readList('selectedFriends', DEFAULT_FILTERS.selectedFriends),
    showCompleted: localStorage.getItem('showCompleted') !== 'false',
    showNotCompleted: localStorage.getItem('showNotCompleted') !== 'false',
    showMasterpiece: localStorage.getItem('showMasterpiece') === 'true',
});

export const getFilters = (): Filters => {
    currentFilters ??= readFilters();
    return currentFilters;
};

export const getServerFilters = (): Filters => DEFAULT_FILTERS;

export const updateFilters = (changes: Partial<Filters>): void => {
    currentFilters = { ...getFilters(), ...changes };
    Object.entries(currentFilters).forEach(([key, value]) => {
        localStorage.setItem(key, typeof value === 'string' ? value : JSON.stringify(value));
    });
    listeners.forEach(notify => notify());
};

export const subscribeToFilters = (listener: () => void): (() => void) => {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
};
