import { DEFAULT_PLATFORMS } from '@/util/constants';

const PENDING_ATTRIBUTE = 'data-filters-pending';

export const FILTERED_LIST_CLASS = 'filtered-list';

export const PENDING_FILTERS_STYLE = `html[${PENDING_ATTRIBUTE}] .${FILTERED_LIST_CLASS}{visibility:hidden}`;

export const PENDING_FILTERS_SCRIPT = `
try {
    var read = function (key) { return localStorage.getItem(key); };
    var platforms = read('selectedPlatforms');
    var friends = read('selectedFriends');
    if (
        read('searchQuery') ||
        (platforms && platforms !== '${JSON.stringify(DEFAULT_PLATFORMS)}') ||
        (friends && friends !== '[]' && location.pathname === '/friends') ||
        read('showCompleted') === 'false' ||
        read('showNotCompleted') === 'false' ||
        read('showMasterpiece') === 'true'
    ) {
        document.documentElement.setAttribute('${PENDING_ATTRIBUTE}', '');
    }
} catch (error) {}
`;

export const showFilteredList = (): void => {
    document.documentElement.removeAttribute(PENDING_ATTRIBUTE);
};
