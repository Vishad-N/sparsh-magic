import type { Block } from '@/lib/blog';

/** A post's text, the same on the public page and in the editor's preview. */
export default function PostBody({ body }: { body: Block[] }) {
  return (
    <>
      {body.map((b, i) => {
        if (b.type === 'h2') return <h2 key={i}>{b.text}</h2>;
        if (b.type === 'quote') return <blockquote key={i}>{b.text}</blockquote>;
        if (b.type === 'ul')
          return (
            <ul key={i}>
              {b.items.map((it, n) => (
                <li key={n}>{it}</li>
              ))}
            </ul>
          );
        return <p key={i}>{b.text}</p>;
      })}
    </>
  );
}
