import { createHash } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { contentSecurityPolicy, withContentSecurityPolicy } from './csp.ts';

const sha256 = (text: string) => createHash('sha256').update(text).digest('base64');
const page = (body: string) =>
  `<!doctype html><html><head><meta charset="utf-8" />${body}</head></html>`;

describe('the Content-Security-Policy', () => {
  it('allows only the site’s own files when nothing is written inside the page', async () => {
    const policy = await contentSecurityPolicy(
      page('<script type="module" src="./a.js"></script>'),
    );
    expect(policy).toContain("script-src 'self';");
    expect(policy).toContain("default-src 'none'");
    expect(policy).not.toContain('unsafe-inline');
  });

  it('allows a script and a style written inside the page by their exact hash', async () => {
    const script = 'console.log(1)';
    const style = 'body{color:red}';
    const policy = await contentSecurityPolicy(
      page(`<script type="module">${script}</script><style>${style}</style>`),
    );
    expect(policy).toContain(`script-src 'self' 'sha256-${sha256(script)}'`);
    expect(policy).toContain(`style-src 'self' 'sha256-${sha256(style)}'`);
  });

  it('is added right after <meta charset>, before anything else loads', async () => {
    const html = await withContentSecurityPolicy(page('<title>x</title>'));
    expect(html).toMatch(
      /<meta charset="utf-8" \/>\s*<meta http-equiv="Content-Security-Policy" content="[^"]+" \/>/,
    );
  });
});
