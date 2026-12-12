/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import {useEffect, useState} from 'react';
import type {MouseEvent} from 'react';
import NextLink from 'next/link';
import {useRouter} from 'next/router';
import {readerPath} from 'utils/readerHref';
import {Logo} from '../../Logo';
import {Search} from 'components/Search';
import {SidebarRouteTree} from '../Sidebar';
import type {RouteItem} from '../getRouteMeta';
import manifest from '../../../readerManifest.json';

declare global {
  interface Window {
    __theme: string;
    __setPreferredTheme: (theme: string) => void;
  }
}

function preserveHash(event: MouseEvent<HTMLAnchorElement>) {
  event.currentTarget.hash = window.location.hash;
}

export default function TopNav({routeTree, breadcrumbs}: {
  routeTree: RouteItem;
  breadcrumbs: RouteItem[];
  section: 'learn' | 'reference' | 'community' | 'blog' | 'home' | 'unknown';
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showSearch, setShowSearch] = useState(false);
  const {asPath, basePath} = useRouter();
  const path = readerPath(asPath);
  const isOriginal = path.startsWith('/original/');
  const sourcePath = path.replace(/^\/original/, '');
  const article = manifest.articles.find((item) => item.path === sourcePath);
  const languagePath = isOriginal ? sourcePath : '/original' + sourcePath;
  const languageHref = basePath + languagePath + (basePath ? '/' : '');
  useEffect(() => setIsMenuOpen(false), [asPath]);
  useEffect(() => {
    if (!isMenuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [isMenuOpen]);
  return <>
    <Search isOpen={showSearch} onOpen={() => setShowSearch(true)} onClose={() => setShowSearch(false)} />
    <header className="sticky top-0 z-40 border-b border-border dark:border-border-dark bg-wash dark:bg-wash-dark">
      <nav aria-label="Главное меню" className="flex items-center justify-between gap-2 px-3 sm:px-5 h-16">
        <div className="flex items-center gap-2">
          <button type="button" aria-label="Оглавление" aria-expanded={isMenuOpen} aria-controls="reader-mobile-menu" className="lg:hidden px-3 py-2 rounded-lg hover:bg-highlight" onClick={() => setIsMenuOpen(!isMenuOpen)}>☰</button>
          <NextLink href="/learn" className="flex items-center gap-2 font-bold text-primary dark:text-primary-dark">
            <Logo className="w-9 h-9 text-brand dark:text-brand-dark" />
            <span>React <span className="hidden sm:inline text-secondary dark:text-secondary-dark font-normal">Learn / RU</span></span>
          </NextLink>
        </div>
        <div className="flex items-center gap-1 sm:gap-3 text-sm">
          <button type="button" onClick={() => setShowSearch(true)} className="hidden sm:block px-3 py-2 rounded-lg bg-highlight dark:bg-highlight-dark">Найти статью <span className="opacity-60">⌘K</span></button>
          <button type="button" aria-label="Найти статью" onClick={() => setShowSearch(true)} className="sm:hidden px-2 py-2">Поиск</button>
          {article && <a href={languageHref} onClick={preserveHash} className="text-link dark:text-link-dark px-2 py-2">{isOriginal ? 'По-русски' : 'English'}</a>}
          <button type="button" aria-label="Включить тёмную тему" onClick={() => window.__setPreferredTheme('dark')} className="dark:hidden px-2 py-2">Тёмная</button>
          <button type="button" aria-label="Включить светлую тему" onClick={() => window.__setPreferredTheme('light')} className="hidden dark:block px-2 py-2">Светлая</button>
        </div>
      </nav>
      {isMenuOpen && <div id="reader-mobile-menu" onClick={(event) => {
        if (event.target instanceof Element && event.target.closest('a')) setIsMenuOpen(false);
      }} className="lg:hidden overflow-y-auto bg-wash dark:bg-wash-dark" style={{maxHeight: 'calc(100dvh - 4rem)'}}>
        <SidebarRouteTree routeTree={routeTree} breadcrumbs={breadcrumbs} isForceExpanded />
      </div>}
    </header>
    {article && <div className="px-5 py-2 text-sm text-secondary dark:text-secondary-dark border-b border-border dark:border-border-dark flex flex-wrap gap-x-4 gap-y-1">
      <span>{isOriginal ? 'Английский оригинал' : article.translationReady ? 'Неофициальный перевод' : 'Перевод готовится'}</span>
      <a href={'https://react.dev' + sourcePath} target="_blank" rel="noreferrer" className="text-link dark:text-link-dark">На react.dev ↗</a>
    </div>}
  </>;
}
