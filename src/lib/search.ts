// Product search that forgives case, the word "kue", missing spaces and small typos.

const STOPWORDS = new Set(["kue", "cake", "dan", "yang", "di", "the"]);

export function normalize(s: string): string {
  return s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

export function tokens(query: string): string[] {
  return normalize(query).split(" ").filter((t) => t && !STOPWORDS.has(t));
}

/** Levenshtein distance, stopping early once it exceeds `max`. */
function within(a: string, b: string, max: number): boolean {
  if (Math.abs(a.length - b.length) > max) return false;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      rowMin = Math.min(rowMin, cur[j]);
    }
    if (rowMin > max) return false;
    prev = cur;
  }
  return prev[b.length] <= max;
}

/** One query word matches a text if a text word starts with it, contains it, or is a near miss. */
function tokenMatches(token: string, words: string[], joined: string): boolean {
  if (joined.includes(token)) return true;
  const typos = token.length >= 7 ? 2 : token.length >= 4 ? 1 : 0;
  return typos > 0 && words.some((w) => within(token, w.slice(0, token.length + typos), typos) || within(token, w, typos));
}

/** Score > 0 means the item matches every query word; name hits rank above description hits. */
export function scoreMatch(query: string, fields: { name: string; text: string }): number {
  const qs = tokens(query);
  if (!qs.length) return 1;
  const name = normalize(fields.name);
  const all = `${name} ${normalize(fields.text)}`;
  const nameWords = name.split(" ");
  const allWords = all.split(" ");
  const squashed = all.replace(/ /g, "");
  let score = 0;
  for (const t of qs) {
    if (tokenMatches(t, nameWords, name)) score += 3;
    else if (tokenMatches(t, allWords, all) || squashed.includes(t)) score += 1;
    else return 0;
  }
  return score;
}
