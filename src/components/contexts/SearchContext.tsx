import React, { createContext, ReactNode, useCallback, useContext, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Filters, getFilters, getServerFilters, subscribeToFilters, updateFilters } from '@/util/storedFilters';
import { showFilteredList } from '@/util/pendingFilters';

const SEARCH_DELAY_MS = 300;

interface SearchContextType extends Filters {
  appliedSearchQuery: string;
  areFiltersLoaded: boolean;
  setSearchQuery: (query: string) => void;
  setSelectedPlatforms: (platforms: string[]) => void;
  setSelectedFriends: (friends: string[]) => void;
  setShowCompleted: (show: boolean) => void;
  setShowNotCompleted: (show: boolean) => void;
  setShowMasterpiece: (show: boolean) => void;
  hasVisitedList: boolean;
  markListVisited: () => void;
}

const SearchContext = createContext<SearchContextType | null>(null);

const setSelectedPlatforms = (selectedPlatforms: string[]) => updateFilters({ selectedPlatforms });
const setSelectedFriends = (selectedFriends: string[]) => updateFilters({ selectedFriends });
const setShowCompleted = (showCompleted: boolean) => updateFilters({ showCompleted });
const setShowNotCompleted = (showNotCompleted: boolean) => updateFilters({ showNotCompleted });
const setShowMasterpiece = (showMasterpiece: boolean) => updateFilters({ showMasterpiece });

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const filters = useSyncExternalStore(subscribeToFilters, getFilters, getServerFilters);
  const areFiltersLoaded = useSyncExternalStore(subscribeToFilters, () => true, () => false);
  const [typedSearchQuery, setTypedSearchQuery] = useState<string | null>(null);
  const [hasVisitedList, setHasVisitedList] = useState<boolean>(false);
  const searchDelay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    if (areFiltersLoaded) showFilteredList();
  }, [areFiltersLoaded]);

  const markListVisited = useCallback(() => setHasVisitedList(true), []);

  const applySearchQuery = (searchQuery: string) => {
    updateFilters({ searchQuery });
    setTypedSearchQuery(null);
  };

  const setSearchQuery = (query: string) => {
    clearTimeout(searchDelay.current);
    if (query === '') {
      applySearchQuery('');
      return;
    }
    setTypedSearchQuery(query);
    searchDelay.current = setTimeout(() => applySearchQuery(query), SEARCH_DELAY_MS);
  };

  return (
    <SearchContext.Provider value={{ 
      ...filters,
      searchQuery: typedSearchQuery ?? filters.searchQuery,
      appliedSearchQuery: filters.searchQuery,
      areFiltersLoaded,
      setSearchQuery,
      setSelectedPlatforms,
      setSelectedFriends,
      setShowCompleted,
      setShowNotCompleted,
      setShowMasterpiece,
      hasVisitedList,
      markListVisited
    }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = (): SearchContextType => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};
