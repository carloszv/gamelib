import BlurPlaceholder from '@/components/BlurPlaceholder';
import { useSearch } from '@/components/contexts/SearchContext';
import ExternalLinks from '@/components/ExternalLinks';
import Layout from '@/components/Layout';
import Video from '@/components/Video';
import { Content } from '@/types/contentTypes';
import { convertURL, getRatingStyle } from '@/util/funtions';
import { documentToHtmlString } from '@contentful/rich-text-html-renderer';
import { Document } from '@contentful/rich-text-types';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CloseIcon from '@mui/icons-material/Close';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import WhatsAppIcon from '@mui/icons-material/WhatsApp';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import {
    Box,
    Container,
    Dialog,
    DialogContent,
    IconButton,
    Paper,
    Typography,
    Zoom,
    Chip,
    Divider,
    Grid,
    alpha,
    styled,
    Snackbar,
    Alert,
    Tooltip
} from '@mui/material';
import Image from 'next/image';
import { useRouter } from 'next/router';
import React, { useState } from 'react';


interface ContentPageProps {
    content: Content | null;
}

const HeroSection = styled(Box)(({ theme }) => ({
    position: 'relative',
    width: '100%',
    height: '60vh',
    minHeight: 400,
    maxHeight: 600,
    marginBottom: theme.spacing(4),
    borderRadius: `calc(${theme.shape.borderRadius}px * 2)`,
    overflow: 'hidden',
    backgroundColor: '#1a1a1a',
    [theme.breakpoints.down('sm')]: {
        height: 'auto',
        minHeight: 'auto',
        maxHeight: 'none',
        backgroundColor: 'transparent',
    },
}));

const HeroImage = styled(Image)(({ theme }) => ({
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    objectPosition: 'center',
    [theme.breakpoints.down('sm')]: {
        position: 'static',
        height: 'auto',
        objectFit: 'contain',
    },
}));

const HERO_SIZES = '(max-width: 599.95px) calc(100vw - 32px), (max-width: 1199.95px) calc(100vw - 48px), 1152px';
const SIDE_COVER_SIZES = '(max-width: 1199.95px) 33vw, 330px';

const CoverImageContainer = styled(Box)(({ theme }) => ({
    position: 'relative',
    width: '100%',
    borderRadius: `calc(${theme.shape.borderRadius}px * 2)`,
    overflow: 'hidden',
    backgroundColor: '#f0f0f0',
    cursor: 'pointer',
    transition: 'transform 0.3s ease, box-shadow 0.3s ease',
    '&:hover': {
        transform: 'translateY(-4px)',
        boxShadow: theme.shadows[8],
    },
    aspectRatio: '16 / 9',
    [theme.breakpoints.down('sm')]: {
        aspectRatio: '3 / 4',
    },
}));

const ScoreBadge = styled(Box)(({ theme }) => ({
    position: 'absolute',
    bottom: theme.spacing(3),
    right: theme.spacing(3),
    width: 120,
    height: 120,
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontWeight: 700,
    fontSize: 36,
    border: '4px solid white',
    boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
    zIndex: 2,
    [theme.breakpoints.down('sm')]: {
        width: 80,
        height: 80,
        fontSize: 28,
        border: '3px solid white',
    },
}));

const MasterpieceBadge = styled(Box)(({ theme }) => ({
    position: 'absolute',
    top: theme.spacing(3),
    right: theme.spacing(3),
    display: 'flex',
    alignItems: 'center',
    gap: theme.spacing(1),
    backgroundColor: alpha('#FFD700', 0.95),
    color: '#1a1a1a',
    padding: theme.spacing(1, 2),
    borderRadius: `calc(${theme.shape.borderRadius}px * 2)`,
    fontWeight: 700,
    fontSize: '0.875rem',
    boxShadow: '0 4px 12px rgba(0,0,0,0.2)',
    zIndex: 2,
}));

const PlatformChip = styled(Chip)(({ theme }) => ({
    backgroundColor: alpha(theme.palette.primary.main, 0.1),
    color: theme.palette.primary.main,
    fontWeight: 600,
    fontSize: '0.875rem',
    height: 32,
    border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
}));


const ContentPage: React.FC<ContentPageProps> = ({ content }) => {
    const router = useRouter();
    const { hasVisitedList } = useSearch();
    const [openFullScreen, setOpenFullScreen] = useState(false);
    const [imageError, setImageError] = useState(false);
    const [coverError, setCoverError] = useState(false);
    const [dialogImageError, setDialogImageError] = useState(false);
    const [dialogImageUrl, setDialogImageUrl] = useState<string | null>(null);
    const [snackbarOpen, setSnackbarOpen] = useState(false);

    if (!content) return null;

    const handleBackClick = () => {
        if (hasVisitedList) {
            router.back();
        } else {
            router.push('/collection');
        }
    };

    const handleOpenFullScreen = (imageUrl: string) => {
        setDialogImageUrl(imageUrl);
        setOpenFullScreen(true);
    };

    const handleCloseFullScreen = () => {
        setOpenFullScreen(false);
        setDialogImageError(false);
        setDialogImageUrl(null);
    };

    const handleWhatsAppShare = () => {
        if (typeof window !== 'undefined') {
            const url = window.location.href;
            const text = `Check out ${content.title}!`;
            const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`;
            window.open(whatsappUrl, '_blank');
        }
    };

    const handleCopyLink = async () => {
        if (typeof window !== 'undefined') {
            try {
                const url = window.location.href;
                await navigator.clipboard.writeText(url);
                setSnackbarOpen(true);
            } catch (err) {
                console.error('Failed to copy link:', err);
            }
        }
    };

    const handleCloseSnackbar = () => {
        setSnackbarOpen(false);
    };

    const videos = [content.videoReview, content.videoReview2, content.videoReview3]
        .map((url, index) => ({ url, heading: index > 0 ? `Video Review ${index + 1}` : null }))
        .filter((video): video is { url: string; heading: string | null } => Boolean(video.url));

    return (
        <Layout title={content.title}>
            <Box sx={{ backgroundColor: '#f5f5f5', minHeight: '100vh' }}>
                <Container maxWidth="lg" sx={{ py: { xs: 3, md: 5 } }}>
                    <IconButton 
                        onClick={handleBackClick} 
                        sx={{ 
                            mb: 3,
                            backgroundColor: 'white',
                            '&:hover': {
                                backgroundColor: alpha('#000', 0.05),
                            }
                        }}
                    >
                        <ArrowBackIcon />
                    </IconButton>

                    <HeroSection>
                        {content.cover?.fields.file.url && !imageError ? (
                            <HeroImage
                                src={convertURL(content.cover.fields.file.url)}
                                alt={content.title}
                                width={800}
                                height={1067}
                                sizes={HERO_SIZES}
                                preload
                                onError={() => setImageError(true)}
                            />
                        ) : (
                            <BlurPlaceholder sx={{ zIndex: 0 }} />
                        )}
                        <Box
                            sx={{
                                position: 'absolute',
                                bottom: 0,
                                left: 0,
                                right: 0,
                                height: '40%',
                                background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0) 100%)',
                                zIndex: 1,
                            }}
                        />

                        {content.rating && (
                            <ScoreBadge sx={getRatingStyle(content.rating)}>
                                {content.rating}
                            </ScoreBadge>
                        )}

                        {content.masterpiece && (
                            <MasterpieceBadge>
                                <EmojiEventsIcon sx={{ fontSize: 20 }} />
                                <Typography variant="body2" sx={{ fontWeight: 700 }}>
                                    MASTERPIECE
                                </Typography>
                            </MasterpieceBadge>
                        )}
                    </HeroSection>

                    <Box sx={{ mb: 4 }}>
                        <Box 
                            sx={{ 
                                display: 'flex', 
                                flexDirection: { xs: 'column', sm: 'row' },
                                alignItems: { xs: 'center', sm: 'center' },
                                justifyContent: { xs: 'center', sm: 'space-between' },
                                gap: 2, 
                                mb: 2 
                            }}
                        >
                            <Box 
                                sx={{ 
                                    display: 'flex', 
                                    flexDirection: { xs: 'column', sm: 'row' },
                                    alignItems: { xs: 'center', sm: 'center' },
                                    gap: { xs: 2, sm: 2 },
                                    flex: 1,
                                }}
                            >
                                <Typography 
                                    variant="h3" 
                                    component="h1"
                                    sx={{ 
                                        fontWeight: 700,
                                        fontSize: { xs: '2rem', md: '2.75rem' },
                                        lineHeight: 1.2,
                                        color: '#1a1a1a',
                                        textAlign: { xs: 'center', sm: 'left' },
                                    }}
                                >
                                    {content.title}
                                </Typography>
                                {content.platform && (
                                    <PlatformChip label={content.platform} />
                                )}
                            </Box>
                            <Box 
                                sx={{ 
                                    display: 'flex', 
                                    alignItems: 'center', 
                                    gap: 1,
                                    order: { xs: 2, sm: 1 },
                                }}
                            >
                                <Tooltip title="Share on WhatsApp">
                                    <IconButton
                                        onClick={handleWhatsAppShare}
                                        sx={{
                                            backgroundColor: 'white',
                                            '&:hover': {
                                                backgroundColor: alpha('#25D366', 0.1),
                                            },
                                        }}
                                    >
                                        <WhatsAppIcon sx={{ color: '#25D366' }} />
                                    </IconButton>
                                </Tooltip>
                                <Tooltip title="Copy link">
                                    <IconButton
                                        onClick={handleCopyLink}
                                        sx={{
                                            backgroundColor: 'white',
                                            '&:hover': {
                                                backgroundColor: alpha('#000', 0.05),
                                            },
                                        }}
                                    >
                                        <ContentCopyIcon />
                                    </IconButton>
                                </Tooltip>
                            </Box>
                        </Box>
                        <Divider sx={{ my: 3 }} />
                    </Box>

                    <Grid container spacing={4}>
                        <Grid size={{ xs: 12, md: 8 }}>
                            {content.article && (
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: { xs: 3, md: 4 },
                                        borderRadius: 2,
                                        backgroundColor: 'white',
                                        mb: 3,
                                    }}
                                >
                                    <Typography
                                        variant="h5"
                                        component="h2"
                                        sx={{
                                            fontWeight: 700,
                                            mb: 3,
                                            color: '#1a1a1a',
                                            fontSize: { xs: '1.5rem', md: '1.75rem' },
                                        }}
                                    >
                                        Review
                                    </Typography>
                                    <Divider sx={{ mb: 3 }} />
                                    <Typography
                                        variant="body1"
                                        component="div"
                                        sx={{
                                            lineHeight: 1.8,
                                            color: '#333',
                                            fontSize: '1.1rem',
                                            '& p': {
                                                marginBottom: '1.5rem',
                                            },
                                            '& h2, & h3': {
                                                marginTop: '2rem',
                                                marginBottom: '1rem',
                                                fontWeight: 700,
                                            },
                                        }}
                                        dangerouslySetInnerHTML={{ __html: documentToHtmlString(content.article as Document) }}
                                    />
                                </Paper>
                            )}

                            {videos.length > 0 && (
                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: { xs: 3, md: 4 },
                                        borderRadius: 2,
                                        backgroundColor: 'white',
                                    }}
                                >
                                    <Typography
                                        variant="h5"
                                        component="h3"
                                        sx={{
                                            fontWeight: 700,
                                            mb: 3,
                                            color: '#1a1a1a',
                                            fontSize: { xs: '1.5rem', md: '1.75rem' },
                                        }}
                                    >
                                        Video Review
                                    </Typography>
                                    <Divider sx={{ mb: 3 }} />

                                    {videos.map((video, position) => (
                                        <Box key={position} sx={{ mb: position < videos.length - 1 ? 3 : 0 }}>
                                            {video.heading && (
                                                <>
                                                    <Typography
                                                        variant="subtitle1"
                                                        sx={{ fontWeight: 600, mb: 1, color: '#1a1a1a' }}
                                                    >
                                                        {video.heading}
                                                    </Typography>
                                                    <Divider sx={{ mb: 2 }} />
                                                </>
                                            )}
                                            <Video url={video.url} maxWidth={800} />
                                        </Box>
                                    ))}
                                </Paper>
                            )}
                        </Grid>

                        <Grid size={{ xs: 12, md: 4 }}>
                            <Box sx={{ position: 'sticky', top: 20 }}>
                                {content.cover?.fields.file.url && (
                                    <Paper
                                        elevation={0}
                                        sx={{
                                            p: 2,
                                            mb: 3,
                                            borderRadius: 2,
                                            backgroundColor: 'white',
                                            display: { xs: 'none', md: 'block' },
                                        }}
                                    >
                                        <CoverImageContainer
                                            onClick={() => handleOpenFullScreen(convertURL(content.cover!.fields.file.url))}
                                        >
                                            {!coverError ? (
                                                <Image
                                                    src={convertURL(content.cover.fields.file.url)}
                                                    alt={`${content.title} Cover`}
                                                    fill
                                                    sizes={SIDE_COVER_SIZES}
                                                    style={{
                                                        objectFit: 'contain',
                                                        objectPosition: 'center',
                                                    }}
                                                    onError={() => setCoverError(true)}
                                                />
                                            ) : (
                                                <BlurPlaceholder />
                                            )}
                                        </CoverImageContainer>
                                    </Paper>
                                )}

                                <Paper
                                    elevation={0}
                                    sx={{
                                        p: 3,
                                        borderRadius: 2,
                                        backgroundColor: 'white',
                                    }}
                                >
                                    <ExternalLinks
                                        externalLinks={[
                                            content.externalLink1,
                                            content.externalLink2,
                                            content.externalLink3
                                        ]}
                                    />
                                </Paper>
                            </Box>
                        </Grid>
                    </Grid>
                </Container>
            </Box>

            <Dialog
                open={openFullScreen}
                onClose={handleCloseFullScreen}
                maxWidth="xl"
                fullWidth
                slots={{ transition: Zoom }}
                slotProps={{
                    paper: {
                        sx: {
                            borderRadius: 4,
                            maxWidth: '95%',
                            margin: 'auto'
                        }
                    },
                }}
            >
                <DialogContent
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        minHeight: '60vh',
                        maxHeight: '90vh',
                        backgroundColor: '#1a1a1a',
                        position: 'relative',
                        p: 2,
                        overflow: 'hidden',
                    }}
                >
                    <IconButton
                        onClick={handleCloseFullScreen}
                        sx={{
                            position: 'absolute',
                            top: 16,
                            right: 16,
                            zIndex: 10,
                            backgroundColor: 'rgba(255,255,255,0.9)',
                            '&:hover': {
                                backgroundColor: 'rgba(255,255,255,1)'
                            }
                        }}
                    >
                        <CloseIcon />
                    </IconButton>

                    {dialogImageUrl && !dialogImageError ? (
                        <Box
                            sx={{
                                position: 'relative',
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                maxWidth: '90vw',
                                maxHeight: '85vh',
                            }}
                        >
                            <Image
                                src={dialogImageUrl}
                                alt={content.title}
                                width={1200}
                                height={1600}
                                style={{
                                    width: 'auto',
                                    height: 'auto',
                                    maxWidth: '100%',
                                    maxHeight: '85vh',
                                    objectFit: 'contain',
                                }}
                                onError={() => setDialogImageError(true)}
                            />
                        </Box>
                    ) : (
                        <BlurPlaceholder
                            sx={{
                                position: 'relative',
                                width: '100%',
                                height: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                                maxWidth: '90vw',
                                maxHeight: '85vh',
                            }}
                        />
                    )}
                </DialogContent>
            </Dialog>

            <Snackbar
                open={snackbarOpen}
                autoHideDuration={3000}
                onClose={handleCloseSnackbar}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
            >
                <Alert onClose={handleCloseSnackbar} severity="success" sx={{ width: '100%' }}>
                    Link copied to clipboard!
                </Alert>
            </Snackbar>
        </Layout>
    );
};

export default ContentPage;

