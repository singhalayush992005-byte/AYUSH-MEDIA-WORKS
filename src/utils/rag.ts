export interface RagDocumentInput {
  id?: string;
  title: string;
  category: string;
  content: string;
  sourceUrl?: string;
  approved: boolean;
}

export interface RagResult {
  title: string;
  category: string;
  sourceUrl?: string;
  snippet: string;
  score: number;
}

const STOP_WORDS = new Set([
  'the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with',
  'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had',
  'do', 'does', 'did', 'what', 'how', 'why', 'when', 'where', 'who', 'can', 'could',
  'would', 'should', 'me', 'my', 'we', 'our', 'you', 'your', 'about', 'tell', 'please',
  'i', 'it', 'this', 'that', 'these', 'those', 'from', 'as', 'if', 'not', 'no',
]);

export function tokenizeQuery(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s\-]/g, ' ')
    .split(/\s+/)
    .map((t) => t.trim())
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));
}

export function retrieveKnowledge(
  query: string,
  docs: RagDocumentInput[],
  maxResults = 4,
): RagResult[] {
  const approvedDocs = docs.filter((d) => d.approved === true && d.content.trim().length > 0);
  if (approvedDocs.length === 0) return [];

  const tokens = tokenizeQuery(query);
  if (tokens.length === 0) {
    return approvedDocs.slice(0, maxResults).map((doc) => ({
      title: doc.title,
      category: doc.category,
      sourceUrl: doc.sourceUrl,
      snippet: doc.content.slice(0, 600),
      score: 1,
    }));
  }

  const scored = approvedDocs.map((doc) => {
    const titleLower = doc.title.toLowerCase();
    const categoryLower = doc.category.toLowerCase();
    const contentLower = doc.content.toLowerCase();
    let score = 0;

    for (const token of tokens) {
      if (titleLower.includes(token)) score += 5;
      if (categoryLower.includes(token)) score += 3;
      const occurrences = contentLower.split(token).length - 1;
      if (occurrences > 0) {
        score += Math.min(occurrences, 4) * 1.5;
      }
    }

    return {
      title: doc.title,
      category: doc.category,
      sourceUrl: doc.sourceUrl,
      snippet: doc.content.trim().slice(0, 700),
      score,
    };
  });

  const matched = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));

  if (matched.length === 0) {
    return approvedDocs.slice(0, Math.min(2, maxResults)).map((doc) => ({
      title: doc.title,
      category: doc.category,
      sourceUrl: doc.sourceUrl,
      snippet: doc.content.slice(0, 500),
      score: 0.5,
    }));
  }

  return matched.slice(0, maxResults);
}
