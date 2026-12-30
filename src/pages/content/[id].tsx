import { GetStaticPaths, GetStaticProps } from 'next';
import ContentPage from '../../components/pages/ContentPage';
import { getGameById } from '../../lib/contentful';
import { Content } from '../../types/contentTypes';

interface Props {
    content: Content | null;
}

export default ContentPage;

export const getStaticProps: GetStaticProps<Props> = async ({ params }) => {
    const content = await getGameById(params?.id as string);

    if (!content) {
        return { notFound: true, revalidate: 60 };
    }

    return {
        props: { content },
        revalidate: 60,
    };
};

export const getStaticPaths: GetStaticPaths = async () => {
    return { paths: [], fallback: 'blocking' };
};
