import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BlogIndex, BlogPost } from './pages';
import type { Post } from './post';

// Called by blog-plugin.ts at build time and by the dev server.
export function renderIndex(posts: readonly Post[]): string {
  return renderToStaticMarkup(createElement(BlogIndex, { posts }));
}

export function renderPost(post: Post): string {
  return renderToStaticMarkup(createElement(BlogPost, { post }));
}
