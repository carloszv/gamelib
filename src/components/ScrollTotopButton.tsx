import React, { useState, useEffect } from 'react';
import { Zoom, styled } from '@mui/material';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';

const Position = styled('div')({
    position: 'fixed',
    bottom: '20px',
    right: '20px',
    zIndex: 1000,
});

const Circle = styled('div')({
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    color: 'white',
    borderRadius: '50%',
    width: '50px',
    height: '50px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    cursor: 'pointer',
    boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
    transition: 'transform 0.3s ease, background-color 0.3s ease',
    '@media (hover: hover)': {
        '&:hover': {
            transform: 'scale(1.1)',
            backgroundColor: 'rgba(0, 0, 0, 0.9)',
        },
    },
    '&:active': {
        transform: 'scale(0.9)',
    },
});

const ScrollToTopButton: React.FC = () => {
    const [isVisible, setIsVisible] = useState(false);

    const scrollToTop = () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    };

    useEffect(() => {
        const toggleVisibility = () => {
            setIsVisible(window.scrollY > window.innerHeight / 2);
        };

        window.addEventListener('scroll', toggleVisibility, { passive: true });
        
        return () => {
            window.removeEventListener('scroll', toggleVisibility);
        };
    }, []);

    return (
        <Zoom in={isVisible} timeout={300} unmountOnExit>
            <Position>
                <Circle onClick={scrollToTop}>
                    <KeyboardArrowUpIcon fontSize="large" />
                </Circle>
            </Position>
        </Zoom>
    );
};

export default ScrollToTopButton;
