/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import {Fragment, useMemo} from 'react';
import {useRouter} from 'next/router';
import {Page} from 'components/Layout/Page';
import sidebarLearn from '../sidebarLearn.json';
import {MDXComponents} from 'components/MDX/MDXComponents';
import compileMDX from 'utils/compileMDX';
import readerManifest from '../readerManifest.json';

export default function Layout({content, toc, meta, languages}) {
  const parsedContent = useMemo(
    () => JSON.parse(content, reviveNodeOnClient),
    [content]
  );
  const parsedToc = useMemo(() => JSON.parse(toc, reviveNodeOnClient), [toc]);
  const {asPath} = useRouter();
  const section = 'learn';
  const routeTree = asPath.startsWith('/original/')
    ? readerManifest.originalNavigation
    : sidebarLearn;
  return (
    <Page
      toc={parsedToc}
      routeTree={routeTree}
      meta={meta}
      section={section}
      languages={languages}>
      {parsedContent}
    </Page>
  );
}

// Deserialize a client React tree from JSON.
function reviveNodeOnClient(parentPropertyName, val) {
  if (Array.isArray(val) && val[0] == '$r') {
    // Assume it's a React element.
    let Type = val[1];
    let key = val[2];
    if (key == null) {
      key = parentPropertyName; // Index within a parent.
    }
    let props = val[3];
    if (Type === 'wrapper') {
      Type = Fragment;
      props = {children: props.children};
    }
    if (Type in MDXComponents) {
      Type = MDXComponents[Type];
    }
    if (!Type) {
      console.error('Unknown type: ' + Type);
      Type = Fragment;
    }
    return <Type key={key} {...props} />;
  } else {
    return val;
  }
}

// Put MDX output into JSON for client.
export async function getStaticProps(context) {
  const fs = require('fs');
  const rootDir = process.cwd() + '/src/content/';

  // Read MDX from the file.
  let path = (context.params.markdownPath || []).join('/') || 'index';
  let mdx;
  try {
    mdx = fs.readFileSync(rootDir + path + '.md', 'utf8');
  } catch {
    mdx = fs.readFileSync(rootDir + path + '/index.md', 'utf8');
  }

  const {toc, content, meta, languages} = await compileMDX(mdx, path, {});
  return {
    props: {
      toc,
      content,
      meta,
      languages,
    },
  };
}

// Collect all MDX files for static generation.
export async function getStaticPaths() {
  const paths = ['', 'learn', ...readerManifest.articles.flatMap((article) => [
    article.path.slice(1),
    'original' + article.path,
  ])].map((path) => ({params: {markdownPath: path ? path.split('/') : []}}));
  return {paths, fallback: false};
}
