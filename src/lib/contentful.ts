import { createClient } from 'contentful';
import type { Entry, EntrySkeletonType } from 'contentful';

import type { Content, GameSummary } from '@/types/contentTypes';

type SelectField = 'sys.id' | `fields.${string}`;

export const GAME_CONTENT_TYPE = 'gamePage';
const PAGE_SIZE = 1000;
const SUMMARY_FIELDS: SelectField[] = [
    'sys.id',
    'fields.title',
    'fields.platform',
    'fields.cover',
    'fields.rating',
    'fields.masterpiece',
    'fields.category',
    'fields.friends',
];
const TITLE_FIELDS: SelectField[] = ['sys.id', 'fields.title'];

const client = createClient({
    space: process.env.CONTENTFUL_SPACE_ID!,
    accessToken: process.env.CONTENTFUL_ACCESS_TOKEN!,
});

const toSerialisable = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const getAllEntries = async (select: SelectField[]): Promise<Entry<EntrySkeletonType>[]> => {
    const entries: Entry<EntrySkeletonType>[] = [];
    let total = 0;

    do {
        const response = await client.getEntries({
            content_type: GAME_CONTENT_TYPE,
            select,
            limit: PAGE_SIZE,
            skip: entries.length,
        });
        if (response.items.length === 0) break;
        entries.push(...response.items);
        total = response.total;
    } while (entries.length < total);

    return entries;
};

const toSummary = ({ sys, fields }: Entry<EntrySkeletonType>): GameSummary => {
    const { title, platform, cover, rating, masterpiece, category, friends } = fields as unknown as Content;

    return toSerialisable({
        id: sys.id,
        title,
        platform,
        coverUrl: cover?.fields?.file?.url,
        rating,
        masterpiece,
        category,
        friends,
    });
};

const isNotFound = (error: unknown): boolean =>
    (error as { sys?: { id?: string } } | null)?.sys?.id === 'NotFound';

export const getGameSummaries = async (): Promise<GameSummary[]> => {
    const entries = await getAllEntries(SUMMARY_FIELDS);
    return entries.map(toSummary);
};

export const getGameTitles = async (): Promise<Pick<GameSummary, 'id' | 'title'>[]> => {
    const entries = await getAllEntries(TITLE_FIELDS);
    return entries.map(toSummary);
};

const getEntryOrNull = async (id: string): Promise<Entry<EntrySkeletonType> | null> => {
    try {
        return await client.getEntry(id);
    } catch (error) {
        if (isNotFound(error)) return null;
        throw error;
    }
};

export const getPublishedRevision = async (id: string): Promise<number | null> =>
    (await getEntryOrNull(id))?.sys.revision ?? null;

export const getGameById = async (id: string): Promise<Content | null> => {
    const entry = await getEntryOrNull(id);
    if (!entry || entry.sys.contentType.sys.id !== GAME_CONTENT_TYPE) return null;
    return toSerialisable({ ...(entry.fields as unknown as Content), id: entry.sys.id });
};
