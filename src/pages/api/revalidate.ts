import { createHash, timingSafeEqual } from 'crypto';
import type { NextApiRequest, NextApiResponse } from 'next';
import { GAME_CONTENT_TYPE, getGameById, getPublishedRevision } from '@/lib/contentful';
import { titleToSlug } from '@/util/funtions';
import { CATEGORY_PATHS } from '@/util/viewMode';

interface WebhookEvent {
    sys?: {
        id?: string;
        type?: string;
        revision?: number;
        contentType?: { sys?: { id?: string } };
    };
}

const DELIVERY_ATTEMPTS = 6;
const DELIVERY_WAIT_MS = 1000;

const hash = (value: string): Buffer => createHash('sha256').update(value).digest();

const isAuthorised = (req: NextApiRequest): boolean => {
    const expected = process.env.REVALIDATE_SECRET;
    const received = req.headers['x-revalidate-secret'];
    if (!expected || typeof received !== 'string') return false;
    return timingSafeEqual(hash(received), hash(expected));
};

const parseEvent = (body: unknown): WebhookEvent | null => {
    try {
        const event: unknown = typeof body === 'string' ? JSON.parse(body) : body;
        return typeof event === 'object' ? event : null;
    } catch {
        return null;
    }
};

const waitForDelivery = async (id: string, isDelivered: (revision: number | null) => boolean): Promise<void> => {
    for (let attempt = 1; attempt <= DELIVERY_ATTEMPTS; attempt++) {
        if (isDelivered(await getPublishedRevision(id))) return;
        await new Promise(resolve => setTimeout(resolve, DELIVERY_WAIT_MS));
    }
    throw new Error(`Contentful does not deliver the change to ${id} yet`);
};

const getGamePaths = async (id: string, type: string, revision: number): Promise<string[]> => {
    if (type === 'DeletedEntry') {
        await waitForDelivery(id, published => published === null);
        return [];
    }
    await waitForDelivery(id, published => published !== null && published >= revision);
    const game = await getGameById(id);
    return game ? [`/game/${titleToSlug(game.title)}`] : [];
};

export default async function handler(req: NextApiRequest, res: NextApiResponse): Promise<void> {
    if (req.method !== 'POST') {
        res.status(405).json({ message: 'Method not allowed' });
        return;
    }
    if (!isAuthorised(req)) {
        res.status(401).json({ message: 'Unauthorised' });
        return;
    }

    const { id, type, revision = 0, contentType } = parseEvent(req.body)?.sys ?? {};
    if (!id || !type) {
        res.status(400).json({ message: 'Invalid event' });
        return;
    }
    if (!['Entry', 'DeletedEntry'].includes(type) || contentType?.sys?.id !== GAME_CONTENT_TYPE) {
        res.status(200).json({ revalidated: [] });
        return;
    }

    try {
        const paths = [
            ...CATEGORY_PATHS.map(category => `/${category}`),
            ...(await getGamePaths(id, type, revision)),
        ];
        await Promise.all(paths.map(path => res.revalidate(path)));
        res.status(200).json({ revalidated: paths });
    } catch (error) {
        console.error('Revalidation failed:', error);
        res.status(500).json({ message: 'Revalidation failed' });
    }
}
