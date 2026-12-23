import type { ReactElement, ReactNode } from 'react';
import { CONTACT, PROFILE } from '../data/portfolio';
import type { Post } from './post';

const FOCUS = 'rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent';
const LINK = `underline decoration-foreground/50 underline-offset-4 transition-[text-decoration-color] duration-150 hover:decoration-foreground ${FOCUS}`;

const DATE = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });

function PostDate({ post }: { readonly post: Post }): ReactElement {
  return (
    <p className="text-neutral-ink tabular-nums">
      <time dateTime={post.date}>{DATE.format(new Date(post.date))}</time>
      {post.draft ? ' · Draft' : null}
    </p>
  );
}

function Page({ children }: { readonly children: ReactNode }): ReactElement {
  return (
    <div className="mx-auto w-full max-w-[44rem] px-6 pt-8 pb-12 text-[0.9375rem] leading-relaxed sm:px-10 sm:pt-10">
      <nav aria-label="Site" className="flex flex-wrap justify-between gap-x-6 gap-y-2">
        <a href="/" className={`-my-1.5 py-1.5 font-semibold tracking-tight ${FOCUS}`}>
          {PROFILE.name}
        </a>
        <a href="/blog/" className={`-my-1.5 py-1.5 ${LINK}`}>
          Blog
        </a>
      </nav>
      <main className="pt-16 sm:pt-24">{children}</main>
      <footer className="mt-20 border-t border-border pt-8 text-pretty text-neutral-ink">
        I am {PROFILE.name}, {PROFILE.title} in {PROFILE.location}. {PROFILE.mobility}. Write to{' '}
        <a href={`mailto:${CONTACT.email}`} className={`text-foreground ${LINK}`}>
          {CONTACT.email}
        </a>
        .
      </footer>
    </div>
  );
}

export function BlogIndex({ posts }: { readonly posts: readonly Post[] }): ReactElement {
  return (
    <Page>
      <h1 className="text-4xl leading-none font-semibold tracking-tight sm:text-5xl">Blog</h1>
      <p className="mt-5 text-lg text-pretty text-neutral-ink">
        Notes on building AI agents that work inside real companies: MCP, permissions, approvals and evaluation.
      </p>
      <ul className="mt-14 space-y-12">
        {posts.map((post) => (
          <li key={post.slug}>
            <PostDate post={post} />
            <h2 className="mt-1 text-xl leading-snug font-semibold tracking-tight text-balance">
              <a href={`/blog/${post.slug}/`} className={LINK}>
                {post.title}
              </a>
            </h2>
            <p className="mt-2 text-pretty">{post.description}</p>
          </li>
        ))}
      </ul>
    </Page>
  );
}

export function BlogPost({ post }: { readonly post: Post }): ReactElement {
  return (
    <Page>
      <article>
        <PostDate post={post} />
        <h1 className="mt-3 text-3xl leading-[1.1] font-semibold tracking-tight text-balance sm:text-[2.75rem]">
          {post.title}
        </h1>
        {/* The Markdown comes from content/blog in this repository, so it is trusted. */}
        <div className="post-body mt-10" dangerouslySetInnerHTML={{ __html: post.html }} />
      </article>
    </Page>
  );
}
