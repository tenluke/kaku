import type { Plugin } from 'vite';

/*
 * A Content-Security-Policy for both builds: a browser rule that only runs the scripts and
 * styles the app ships with. If text from saved data ever reached the page as HTML by mistake,
 * a script hidden in it would not run. See docs/DECISIONS.md (decision 23).
 *
 * The website loads its files from its own address ('self'). The single offline file has its
 * script and style written inside the page, so those are allowed by their SHA-256 hash: only
 * that exact text may run. The policy is added at build time, as the last step, because the
 * hashes must be of the finished page (the dev server isn't affected).
 */

const INLINE_SCRIPT = /<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g;
const INLINE_STYLE = /<style[^>]*>([\s\S]*?)<\/style>/g;

/** The CSP source for exactly this text: 'sha256-…' (Web Crypto, in Node and in browsers). */
async function hashOf(text: string): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  const base64 = btoa(String.fromCharCode(...new Uint8Array(digest)));
  return `'sha256-${base64}'`;
}

const hashesOf = (html: string, pattern: RegExp): Promise<string[]> =>
  Promise.all([...html.matchAll(pattern)].map((match) => hashOf(match[1] ?? '')));

/** The policy for this page: its own files, plus the scripts and styles written inside it. */
export async function contentSecurityPolicy(html: string): Promise<string> {
  const scripts = ["'self'", ...(await hashesOf(html, INLINE_SCRIPT))].join(' ');
  // Styles are looked for outside scripts, so text inside the script can't be taken for one.
  const outsideScripts = html.replace(INLINE_SCRIPT, '');
  const styles = ["'self'", ...(await hashesOf(outsideScripts, INLINE_STYLE))].join(' ');
  return [
    "default-src 'none'",
    `script-src ${scripts}`,
    `style-src ${styles}`,
    // Icons and the logo are data: URLs in the single file.
    "img-src 'self' data:",
    "font-src 'self' data:",
    "connect-src 'self'",
    "manifest-src 'self'",
    "base-uri 'none'",
    "form-action 'none'",
    "object-src 'none'",
  ].join('; ');
}

/** Puts the policy right after <meta charset>, so it applies before anything else loads. */
export async function withContentSecurityPolicy(html: string): Promise<string> {
  const meta = `<meta http-equiv="Content-Security-Policy" content="${await contentSecurityPolicy(html)}" />`;
  const charset = /<meta charset="[^"]*"\s*\/?>/i;
  if (!charset.test(html)) throw new Error('index.html has no <meta charset>');
  return html.replace(charset, (tag) => `${tag}\n    ${meta}`);
}

/** The Vite plugin: adds the policy to every built HTML page, after everything else. */
export function contentSecurityPolicyPlugin(): Plugin {
  return {
    name: 'kaku-content-security-policy',
    apply: 'build',
    enforce: 'post',
    // 'post', and listed after vite-plugin-singlefile (which also inlines in a 'post' step), so
    // the page is final when it is hashed.
    generateBundle: {
      order: 'post',
      async handler(_options, bundle) {
        for (const file of Object.values(bundle)) {
          if (file.type === 'asset' && file.fileName.endsWith('.html')) {
            file.source = await withContentSecurityPolicy(String(file.source));
          }
        }
      },
    },
  };
}
