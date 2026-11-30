export interface ParsedCurl {
  url: string;
  method?: string;
  headers: string[];
  body?: string;
}

export function parseCurl(raw: string): ParsedCurl | null {
  const text = raw.replace(/\\\r?\n/g, ' ').trim();
  const urlMatch = text.match(/curl\s+(?:-X\s+\w+\s+)?'([^']+)'/) || text.match(/curl\s+(?:-X\s+\w+\s+)?"([^"]+)"/);
  if (!urlMatch) return null;

  const headers: string[] = [];
  const hre = /-H\s+'([^']*)'|-H\s+"([^"]*)"/g;
  let m: RegExpExecArray | null;
  while ((m = hre.exec(text))) {
    const h = m[1] ?? m[2];
    if (h) headers.push(h.replace(/^cookie:/i, 'Cookie:'));
  }

  const bodyMatch =
    text.match(/--data-raw\s+'([\s\S]*?)'(?=\s+-|$)/) ||
    text.match(/--data(?:-binary|-ascii)?\s+'([\s\S]*?)'(?=\s+-|$)/) ||
    text.match(/--data-raw\s+"([\s\S]*?)"(?=\s+-|$)/);

  return {
    url: urlMatch[1] ?? urlMatch[2],
    method: text.match(/-X\s+(\w+)/)?.[1]?.toUpperCase(),
    headers,
    body: bodyMatch?.[1]?.replace(/\\"/g, '"').replace(/\\\\/g, '\\')
  };
}