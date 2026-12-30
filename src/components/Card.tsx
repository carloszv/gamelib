import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import type { GameSummary } from '../types/contentTypes';
import BlurPlaceholder from './BlurPlaceholder';
import { convertURL, titleToSlug } from '@/util/funtions';
import { Typography, styled } from '@mui/material';
import { getRatingStyle } from '@/util/funtions';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';

const CardFrame = styled('div')({
    position: 'relative',
    width: '100%',
    paddingTop: '135%',
    borderRadius: '12px',
    overflow: 'hidden',
    boxShadow: '0 6px 12px rgba(0,0,0,0.1)',
    backgroundColor: '#f0f0f0',
    transition: 'all 0.3s ease',
});

const ImageOverlay = styled('div')({
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0) 100%)',
    padding: '10px',
    display: 'flex',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
});

const RatingCircle = styled('div')({
    display: 'inline-block',
    width: '40px',
    height: '40px',
    lineHeight: '40px',
    textAlign: 'center',
    borderRadius: '50%',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 'bold',
    fontSize: '16px',
    border: '2px solid white',
    boxShadow: '0 4px 6px rgba(0,0,0,0.2)',
});

const CardTitle = styled(Typography)({
    marginTop: '10px',
    textAlign: 'center',
    fontWeight: 600,
    transition: 'color 0.3s ease',
    '&:hover': {
        color: '#1976d2',
    },
});

const MasterpieceIcon = styled(EmojiEventsIcon)({
    color: 'gold',
    filter: 'drop-shadow(0 2px 2px rgba(0,0,0,0.3))',
    width: '30px',
    height: '30px',
});

const IMAGE_SIZES = '(max-width: 599.95px) 46vw, (max-width: 899.95px) 33vw, (max-width: 1199.95px) 17vw, 200px';

interface CardProps {
    page: GameSummary;
    className?: string;
    showTitle?: boolean;
    index?: number;
}

const Card: React.FC<CardProps> = ({ page, showTitle = true, index = 0 }) => {
    const [imageError, setImageError] = useState(false);
    const isAboveFold = index < 6;

    return (
        <Link href={`/game/${titleToSlug(page.title)}`} passHref style={{ textDecoration: 'none' }}>
            {page.coverUrl ? (
                <CardFrame>
                    {!imageError ? (
                        <Image
                            src={convertURL(page.coverUrl)} 
                            alt={page.title}
                            fill
                            sizes={IMAGE_SIZES}
                            style={{ 
                                objectFit: "fill",
                                filter: 'brightness(0.9)'
                            }}
                            loading={isAboveFold ? "eager" : "lazy"}
                            priority={isAboveFold}
                            onError={() => setImageError(true)}
                        />
                    ) : (
                        <BlurPlaceholder />
                    )}
                    <ImageOverlay>
                        {page.rating && (
                            <RatingCircle 
                               
                                style={{ ...getRatingStyle(page.rating) }}
                            >
                                {page.rating}
                            </RatingCircle>
                        )}
                        {page.masterpiece && (
                            <MasterpieceIcon />
                        )}
                    </ImageOverlay>
                </CardFrame>
            ) : null}
            {showTitle && <CardTitle 
                variant="h6" 
                color="textPrimary"
            >
                {page.title}
            </CardTitle>}
        </Link>
    );
};

export default React.memo(Card);