import React from 'react';
import type { AppProps } from 'next/app';
import { SearchProvider } from '@/components/contexts/SearchContext';

const App = ({ Component, pageProps }: AppProps): React.JSX.Element => {
    return (
        <SearchProvider>
            <Component {...pageProps} />
        </SearchProvider>
    );
};

export default App;
