interface MetaTag {
  title?: string;
  name?: string;
  property?: string;
  content?: string;
}

export interface PageHead {
  meta: Array<MetaTag>;
}

export function pageHead(title: string, description: string): PageHead {
  const full = `${title} — SmartRAG-HN`;
  return {
    meta: [
      { title: full },
      { name: "description", content: description },
      { property: "og:title", content: full },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  };
}
