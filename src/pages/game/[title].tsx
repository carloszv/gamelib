import { GetStaticPaths, GetStaticProps } from 'next';
import ContentPage from '../../components/pages/ContentPage';
import { getGameById, getGameTitles } from '../../lib/contentful';
import { Content } from '../../types/contentTypes';
import { titleToSlug } from '../../util/funtions';

interface Props {
    content: Content | null;
}

export default ContentPage;

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
    const titleSlug = params?.title as string;
    const games = await getGameTitles();
    const match = games.find(game => titleToSlug(game.title) === titleSlug);
    const content = match ? await getGameById(match.id) : null;

    if (!content) {
        return { notFound: true, revalidate: 60 };
    }

    return {
        props: { content },
        revalidate: 60,
    };
};

export const getStaticPaths: GetStaticPaths = async () => {
    const games = await getGameTitles();

    return {
        paths: games.map(game => ({ params: { title: titleToSlug(game.title) } })),
        fallback: 'blocking',
    };
};
