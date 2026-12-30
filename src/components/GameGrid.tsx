import React from 'react';
import { Box, Grid } from '@mui/material';
import Card from './Card';
import type { GameSummary } from '../types/contentTypes';
import Image from 'next/image';

interface GameGridProps {
    filteredGamePages: GameSummary[];
    showTitle: boolean;
}

const GameGrid: React.FC<GameGridProps> = ({ filteredGamePages, showTitle = true }) => {
    return (
        <Grid 
            container 
            sx={{
                marginTop: '20px',
                maxWidth: '1200px',
                width: '100%',
                padding: '0 16px',
                display: 'flex',
                justifyContent: 'center',
                flexWrap: 'wrap',
                gap: '12px',
            }}
        >
            {filteredGamePages.length > 0 ? (
                filteredGamePages.map((page, index) => (
                    <Grid
                        key={page.id}
                        item
                        xs={5.5}
                        sm={4}
                        md={2}
                        sx={{
                            transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                            '&:hover': {
                                transform: 'scale(1.05)',
                                boxShadow: '0 10px 20px rgba(0,0,0,0.2)',
                                zIndex: 10,
                            },
                        }}
                    >
                        <Card page={page} showTitle={showTitle} index={index} />
                    </Grid>
                ))
            ) : (
                <Box sx={{ width: '100%', maxWidth: 744, mx: 'auto' }}>
                    <Image
                        src="/not_found.png"
                        alt="not found"
                        width={600}
                        height={600}
                        sizes="(max-width: 776px) 100vw, 744px"
                        style={{ width: '100%', height: 'auto' }}
                    />
                </Box>
            )}
        </Grid>
    );
};

export default React.memo(GameGrid); 
