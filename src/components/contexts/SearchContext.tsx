import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect, useRef } from 'react';
import { DEFAULT_PLATFORMS } from '@/util/constants';

const SEARCH_DELAY_MS = 300;

interface SearchContextType {
  searchQuery: string;
  appliedSearchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedPlatforms: string[];
  setSelectedPlatforms: (platforms: string[]) => void;
  selectedFriends: string[];
  setSelectedFriends: (friends: string[]) => void;
  showCompleted: boolean;
  setShowCompleted: (show: boolean) => void;
  showNotCompleted: boolean;
  setShowNotCompleted: (show: boolean) => void;
  showMasterpiece: boolean;
  setShowMasterpiece: (show: boolean) => void;
  hasVisitedList: boolean;
  markListVisited: () => void;
}

const SearchContext = createContext<SearchContextType>({
  searchQuery: '',
  appliedSearchQuery: '',
  setSearchQuery: () => {},
  selectedPlatforms: [],
  setSelectedPlatforms: () => {},
  selectedFriends: [],
  setSelectedFriends: () => {},
  showCompleted: true,
  setShowCompleted: () => {},
  showNotCompleted: true,
  setShowNotCompleted: () => {},
  showMasterpiece: false,
  setShowMasterpiece: () => {},
  hasVisitedList: false,
  markListVisited: () => {}
});

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [searchQuery, setTypedSearchQuery] = useState<string>('');
  const [appliedSearchQuery, setAppliedSearchQuery] = useState<string>('');
  const searchDelay = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(DEFAULT_PLATFORMS);
   const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [showCompleted, setShowCompleted] = useState<boolean>(true);
  const [showNotCompleted, setShowNotCompleted] = useState<boolean>(true);
  const [showMasterpiece, setShowMasterpiece] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);
  const [hasVisitedList, setHasVisitedList] = useState<boolean>(false);

  const markListVisited = useCallback(() => setHasVisitedList(true), []);

  const setSearchQuery = (query: string) => {
    setTypedSearchQuery(query);
    clearTimeout(searchDelay.current);
    if (query === '') {
      setAppliedSearchQuery('');
      return;
    }
    searchDelay.current = setTimeout(() => setAppliedSearchQuery(query), SEARCH_DELAY_MS);
  };

  useEffect(() => {
    const storedSearchQuery = localStorage.getItem('searchQuery') || '';
    const storedPlatformsJson = localStorage.getItem('selectedPlatforms');
    const storedPlatforms = storedPlatformsJson 
      ? JSON.parse(storedPlatformsJson)
      : DEFAULT_PLATFORMS;
    const storedFriendsJson = localStorage.getItem('selectedFriends');
    const storedFriends = storedFriendsJson ? JSON.parse(storedFriendsJson) : [];
    const storedShowCompleted = localStorage.getItem('showCompleted') !== 'false';
    const storedShowNotCompleted = localStorage.getItem('showNotCompleted') !== 'false';
    const storedShowMasterpiece = localStorage.getItem('showMasterpiece') === 'true';

    setTypedSearchQuery(storedSearchQuery);
    setAppliedSearchQuery(storedSearchQuery);
    setSelectedPlatforms(storedPlatforms);
    setSelectedFriends(storedFriends);
    setShowCompleted(storedShowCompleted);
    setShowNotCompleted(storedShowNotCompleted);
    setShowMasterpiece(storedShowMasterpiece);
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (isHydrated) {
      localStorage.setItem('searchQuery', searchQuery);
      localStorage.setItem('selectedPlatforms', JSON.stringify(selectedPlatforms));
      localStorage.setItem('selectedFriends', JSON.stringify(selectedFriends));
      localStorage.setItem('showCompleted', String(showCompleted));
      localStorage.setItem('showNotCompleted', String(showNotCompleted));
      localStorage.setItem('showMasterpiece', String(showMasterpiece));
    }
  }, [
    searchQuery,
    selectedPlatforms,
    selectedFriends,
    showCompleted,
    showNotCompleted,
    showMasterpiece,
    isHydrated
  ]);

  return (
    <SearchContext.Provider value={{ 
      searchQuery, 
      appliedSearchQuery,
      setSearchQuery,
      selectedPlatforms,
      setSelectedPlatforms,
      selectedFriends,
      setSelectedFriends,
      showCompleted,
      setShowCompleted,
      showNotCompleted,
      setShowNotCompleted,
      showMasterpiece,
      setShowMasterpiece,
      hasVisitedList,
      markListVisited
    }}>
      {children}
    </SearchContext.Provider>
  );
};

export const useSearch = () => {
  const context = useContext(SearchContext);
  if (!context) {
    throw new Error('useSearch must be used within a SearchProvider');
  }
  return context;
};