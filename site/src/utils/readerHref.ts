import manifest from '../readerManifest.json';

export function readerPath(asPath: string): string {
  return asPath.split(/[?#]/)[0].replace(/\/$/, '') || '/';
}

export function readerHref(href: string, currentPath: string): string {
  if (!href.startsWith('/')) return href;
  const sourcePath = href.split(/[?#]/)[0];
  const local = sourcePath === '/learn' || manifest.articles.some((article) => article.path === sourcePath);
  if (!local) return 'https://react.dev' + href;
  return currentPath.startsWith('/original/') && sourcePath !== '/learn'
    ? '/original' + href
    : href;
}
