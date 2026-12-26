// The Preview tab on a post: the page as it will look on the site, updating as you type.
// It loads the site's own /preview/ page in a frame and hands it the draft that is open.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useClient } from 'sanity';

interface Named {
  _id: string;
  name: string;
  slug?: string;
  country?: string;
}

const widths = { Desktop: '100%', Phone: '390px' };

export function Preview({ document }: { document: { displayed: Record<string, any> } }) {
  const doc = document.displayed;
  const client = useClient({ apiVersion: '2026-12-01' });
  const frame = useRef<HTMLIFrameElement>(null);
  const [ready, setReady] = useState(false);
  const [named, setNamed] = useState<Named[]>([]);
  const [width, setWidth] = useState<keyof typeof widths>('Desktop');

  // The place and tags are stored as pointers, so look up their names.
  const placeId: string | undefined = doc.place?._ref;
  const tagIds: string[] = (doc.tags ?? []).map((tag: any) => tag._ref).filter(Boolean);
  const ids = useMemo(() => [placeId, ...tagIds].filter(Boolean) as string[], [placeId, tagIds.join()]);

  useEffect(() => {
    if (ids.length === 0) return setNamed([]);
    let current = true;
    client
      .withConfig({ perspective: 'raw' })
      .fetch<Named[]>(`*[_id in $ids]{ _id, name, "slug": slug.current, country }`, {
        ids: ids.flatMap((id) => [id, `drafts.${id}`]),
      })
      .then((found) => current && setNamed(found))
      .catch(() => current && setNamed([]));
    return () => {
      current = false;
    };
  }, [client, ids]);

  const send = useCallback(() => {
    // A draft of a place or tag wins over its published version.
    const find = (id?: string) =>
      named.find((n) => n._id === `drafts.${id}`) ?? named.find((n) => n._id === id);
    frame.current?.contentWindow?.postMessage(
      { type: 'preview-post', doc, place: find(placeId), tags: tagIds.map(find).filter(Boolean) },
      location.origin,
    );
  }, [doc, named, placeId, tagIds.join()]);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin === location.origin && event.source === frame.current?.contentWindow && event.data?.type === 'preview-ready') {
        setReady(true);
      }
    };
    addEventListener('message', onMessage);
    return () => removeEventListener('message', onMessage);
  }, []);

  useEffect(() => {
    if (ready) send();
  }, [ready, send]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: '#e8e8e8' }}>
      <div style={{ display: 'flex', gap: 8, padding: 8, background: '#fff', borderBottom: '1px solid #d9d9d9' }}>
        {(Object.keys(widths) as Array<keyof typeof widths>).map((name) => (
          <button
            key={name}
            type="button"
            onClick={() => setWidth(name)}
            aria-pressed={width === name}
            style={{
              font: 'inherit',
              fontSize: 13,
              padding: '4px 12px',
              cursor: 'pointer',
              border: '1px solid #000',
              borderRadius: 0,
              background: width === name ? '#000' : '#fff',
              color: width === name ? '#fff' : '#000',
            }}
          >
            {name}
          </button>
        ))}
      </div>
      <iframe
        ref={frame}
        src="/preview/"
        title="Preview of this post"
        style={{ flex: 1, width: widths[width], maxWidth: '100%', margin: '0 auto', border: 0, background: '#fff' }}
      />
    </div>
  );
}
