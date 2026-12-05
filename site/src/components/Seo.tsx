/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import Head from 'next/head';
import type {ReactNode} from 'react';

export interface SeoProps {
  title: string;
  titleForTitleTag?: string;
  description?: string;
  image?: string;
  children?: ReactNode;
  isHomePage: boolean;
  searchOrder?: number;
}

export function Seo({title, titleForTitleTag, children}: SeoProps) {
  return <Head>
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{`${titleForTitleTag || title} · React Learn / RU`}</title>
    <meta name="robots" content="noindex, nofollow" />
    {children}
  </Head>;
}
