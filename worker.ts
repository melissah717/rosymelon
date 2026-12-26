// Every page is a plain file that Cloudflare serves by itself. This only decides what the front
// door shows: the writing studio on studio.rosymelon.com, the home page everywhere else.
interface Env {
  ASSETS: { fetch(request: Request | URL): Promise<Response> };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    if (url.hostname.startsWith('studio.') && url.pathname === '/') {
      const page = await env.ASSETS.fetch(new Request(new URL('/studio/', url), request));
      const response = new Response(page.body, page);
      response.headers.set('X-Robots-Tag', 'noindex');
      return response;
    }
    return env.ASSETS.fetch(request);
  },
};
