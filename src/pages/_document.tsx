import React from 'react';
import { Html, Head, Main, NextScript } from 'next/document';
import { PENDING_FILTERS_SCRIPT, PENDING_FILTERS_STYLE } from '@/util/pendingFilters';

const MyDocument = (): React.JSX.Element => {
  return (
    <Html lang="en">
      <Head>
        <style dangerouslySetInnerHTML={{ __html: PENDING_FILTERS_STYLE }} />
        <script dangerouslySetInnerHTML={{ __html: PENDING_FILTERS_SCRIPT }} />
      </Head>
      <body>
        <Main />
        <NextScript />
      </body>
    </Html>
  );
};

export default MyDocument;
