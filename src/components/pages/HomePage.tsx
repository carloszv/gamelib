import { useSearch } from '@/components/contexts/SearchContext';
import Layout from '@/components/Layout';
import ListCounter from '@/components/ListCounter';
import ScrollToTopButton from '@/components/ScrollTotopButton';
import SearchFilter from '@/components/SearchFilter';
import MenuButton from '@/components/MenuButton';
import type { HomePageProps } from '@/lib/getHomePageProps';
import { PLATFORMS } from '@/util/constants';
import { getFriendsOptions, getViewLists } from '@/util/gameLists';
import { FILTERED_LIST_CLASS } from '@/util/pendingFilters';
import { styled } from '@mui/material';
import { useRouter } from 'next/router';
import React, { useEffect, useMemo } from 'react';
import GameGrid from '../GameGrid';
import SearchBar from '../SearchBar';
import { viewModeToCategory, ViewMode } from '@/util/viewMode';

const Page = styled('div')({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
});

const TopBar = styled('div')({
    display: 'flex',
    alignItems: 'center',
    marginTop: '20px',
});

const FilteredList = styled('div')({
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    width: '100%',
});

const HomePage: React.FC<HomePageProps & { viewMode: ViewMode }> = ({ games, viewMode }) => {
    const { 
        appliedSearchQuery, 
        selectedPlatforms, 
        selectedFriends,
        setSelectedFriends,
        showCompleted,
        showNotCompleted,
        showMasterpiece,
        markListVisited,
        areFiltersLoaded
    } = useSearch();
    
    const router = useRouter();

    const viewLists = useMemo(() => getViewLists(games), [games]);
    const currentList = viewLists[viewMode];

    const masterpieceCount = useMemo(() => {
        return currentList.filter(page => page.masterpiece).length;
    }, [currentList]);

    const friendsOptions = useMemo(() => getFriendsOptions(games), [games]);

    const handleViewModeChange = (mode: ViewMode) => {
        router.push(`/${viewModeToCategory(mode)}`);
    };

    useEffect(() => {
        if (areFiltersLoaded && viewMode === 'friends' && friendsOptions.length > 0 && selectedFriends.length === 0) {
            setSelectedFriends([...friendsOptions]);
        }
    }, [areFiltersLoaded, viewMode, friendsOptions, selectedFriends.length, setSelectedFriends]);

    useEffect(markListVisited, [markListVisited]);

    const filteredGamePages = useMemo(() => {
        return currentList.filter(page => {
            const matchesSearch = page.title.toLowerCase().includes(appliedSearchQuery.toLowerCase());
            
            const matchesPlatform = page.platform ? selectedPlatforms.includes(page.platform) : false;
            
            const matchesCompletion = 
                (showCompleted && page.rating) || 
                (showNotCompleted && !page.rating);
            
            const matchesMasterpiece = masterpieceCount === 0 || !showMasterpiece || page.masterpiece;

            const matchesFriends =
                viewMode !== 'friends' ||
                selectedFriends.length === 0 ||
                (page.friends && page.friends.some(friend => selectedFriends.includes(friend)));
            
            return matchesSearch && matchesPlatform && matchesCompletion && matchesMasterpiece && matchesFriends;
        });
    }, [
        appliedSearchQuery, 
        selectedPlatforms, 
        viewMode,
        currentList,
        showCompleted,
        showNotCompleted,
        showMasterpiece,
        masterpieceCount,
        selectedFriends
    ]);

    return (
        <Layout title="Carlos' GameLib">
            <Page>
                <TopBar>
                    <SearchBar />
                    <SearchFilter 
                        PLATFORMS={PLATFORMS} 
                        masterpieceCount={masterpieceCount}
                        friendsOptions={friendsOptions}
                        viewMode={viewMode}
                    />
                    <MenuButton
                        viewMode={viewMode}
                        onViewModeChange={handleViewModeChange}
                        collectionCount={viewLists.collection.length}
                        wishlistCount={viewLists.wishlist.length}
                        completedCount={viewLists.completed.length}
                        friendsCount={viewLists.friends.length}
                    />
                </TopBar>
                <FilteredList className={FILTERED_LIST_CLASS}>
                    <ListCounter filteredGamePages={filteredGamePages} />
                    <GameGrid filteredGamePages={filteredGamePages} showTitle={false}/>
                </FilteredList>
                <ScrollToTopButton />
            </Page>
        </Layout>
    );
};

export default HomePage;