export type Post = {
  readonly slug: string;
  readonly title: string;
  readonly description: string;
  readonly date: string;
  readonly draft: boolean;
  readonly html: string;
};
