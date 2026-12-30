import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { DEFAULT_PLATFORMS } from '@/util/constants';

interface SearchContextType {
  searchQuery: string;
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
}

const SearchContext = createContext<SearchContextType>({
  searchQuery: '',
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
  setShowMasterpiece: () => {}
});

export const SearchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(DEFAULT_PLATFORMS);
   const [selectedFriends, setSelectedFriends] = useState<string[]>([]);
  const [showCompleted, setShowCompleted] = useState<boolean>(true);
  const [showNotCompleted, setShowNotCompleted] = useState<boolean>(true);
  const [showMasterpiece, setShowMasterpiece] = useState<boolean>(false);
  const [isHydrated, setIsHydrated] = useState<boolean>(false);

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

    setSearchQuery(storedSearchQuery);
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
      setShowMasterpiece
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