/**
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */

/*
 * Copyright (c) Facebook, Inc. and its affiliates.
 */

import {useEffect, useRef, useState} from 'react';
import Link from 'next/link';
import manifest from '../readerManifest.json';

export interface SearchProps {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export function Search({isOpen, onOpen, onClose}: SearchProps) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === 'k' && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        if (isOpen) onClose(); else onOpen();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onOpen, onClose]);
  useEffect(() => {
    if (isOpen) dialog.current?.showModal(); else dialog.current?.close();
  }, [isOpen]);
  const needle = query.trim().toLocaleLowerCase();
  const matches = manifest.articles.filter((article) =>
    (article.title + ' ' + article.englishTitle).toLocaleLowerCase().includes(needle));
  return <dialog ref={dialog} aria-label="Поиск по статьям" onCancel={onClose} onClick={(event) => {
    if (event.target === event.currentTarget) onClose();
  }} className="w-full max-w-2xl p-0 rounded-2xl shadow-2xl text-primary dark:text-primary-dark bg-wash dark:bg-wash-dark backdrop:bg-black/50">
    <div className="flex p-4 gap-3 border-b border-border dark:border-border-dark">
      <input autoFocus aria-label="Название статьи на русском или английском" placeholder="Название статьи на русском или английском…" value={query} onChange={(event) => setQuery(event.target.value)} className="w-full p-2 bg-transparent outline-link" />
      <button type="button" onClick={onClose} aria-label="Закрыть поиск">✕</button>
    </div>
    <div className="p-3 overflow-y-auto" style={{maxHeight: '65vh'}}>
      {matches.length ? <ul>{matches.map((article) => <li key={article.path}>
        <Link href={article.path} onClick={onClose} className="block p-3 rounded-lg hover:bg-highlight dark:hover:bg-highlight-dark text-link dark:text-link-dark">
          {article.title}<span className="block text-sm text-secondary dark:text-secondary-dark">{article.englishTitle}</span>
        </Link>
      </li>)}</ul> : <p className="p-3">Статьи с таким названием не найдены.</p>}
    </div>
  </dialog>;
}
