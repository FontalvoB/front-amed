import type { AppProps } from 'next/app';
import type { ReactElement, ReactNode } from 'react';
import type { NextPage } from 'next';
import { Inter } from 'next/font/google';
import '../styles/globals.css';
import '../styles/print.css';

import 'leaflet/dist/leaflet.css';
import 'tippy.js/dist/tippy.css';

// Configure Inter font
const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

type NextPageWithLayout = NextPage & {
  getLayout?: (page: ReactElement) => ReactNode;
};

type AppPropsWithLayout = AppProps & {
  Component: NextPageWithLayout;
};

export default function App({ Component, pageProps }: AppPropsWithLayout) {
  const getLayout = Component.getLayout ?? ((page) => page);
  return (
    <div className={`${inter.variable} font-sans`}>
      {getLayout(<Component {...pageProps} />)}
    </div>
  );
}
