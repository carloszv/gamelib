export interface ContentImage {
    sys: {
        id: string;
    };
    fields: {
        description: string;
        file: {
            url: string,
            details: {
                image: {
                    height: number,
                    width: number
                }
                size: number
            },
            fileName: string,
            contentType: string
        };
        title: string
    }
}

export interface Content {
    title: string;
    platform?: string;
    cover?: ContentImage;
    article?: {
        content: any;
        data: any;
    };
    rating?: number;
    masterpiece?: boolean;
    id?: string;
    category?: 'Collection' | 'Wishlist' | 'Game';
    videoReview?: string;
    videoReview2?: string;
    videoReview3?: string;
    friends?: string[];
    externalLink1?: string;
    externalLink2?: string;
    externalLink3?: string;
} 

export interface GameSummary {
    id: string;
    title: string;
    platform?: string;
    coverUrl?: string;
    rating?: number;
    masterpiece?: boolean;
    category?: Content['category'];
    friends?: string[];
}
