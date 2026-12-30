import { getGameSummaries } from '@/lib/contentful';
import type { GameSummary } from '@/types/contentTypes';

export interface HomePageProps {
    games: GameSummary[];
}

const sortByTitle = (a: GameSummary, b: GameSummary): number =>
    a.title.trim().localeCompare(b.title.trim(), undefined, {
        sensitivity: 'base',
        numeric: true,
    });

export const getHomePageProps = async (): Promise<{ props: HomePageProps; revalidate: number }> => {
    const games = await getGameSummaries();

    return {
        props: { games: games.sort(sortByTitle) },
        revalidate: 60,
    };
};
