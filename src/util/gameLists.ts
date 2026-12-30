import type { GameSummary } from '@/types/contentTypes';
import type { ViewMode } from '@/util/viewMode';

const isInCollection = (game: GameSummary): boolean => game.category === 'Collection' || !game.category;

const isInWishlist = (game: GameSummary): boolean => game.category === 'Wishlist';

const isPlayed = (game: GameSummary): boolean =>
    game.category === 'Game' || ((isInCollection(game) || isInWishlist(game)) && game.rating !== undefined);

const hasFriends = (game: GameSummary): boolean => Boolean(game.friends && game.friends.length > 0);

export const getViewLists = (games: GameSummary[]): Record<ViewMode, GameSummary[]> => ({
    collection: games.filter(isInCollection),
    wishlist: games.filter(isInWishlist),
    completed: games.filter(isPlayed),
    friends: games.filter(hasFriends),
});

export const getFriendsOptions = (games: GameSummary[]): string[] => {
    const friends = new Set<string>();
    games.forEach(game => {
        game.friends?.forEach(friend => {
            if (friend && friend.trim()) {
                friends.add(friend.trim());
            }
        });
    });
    return Array.from(friends).sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));
};
