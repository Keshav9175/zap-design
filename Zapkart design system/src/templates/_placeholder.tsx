/** Temporary stand-in until the template is ported. */
export function EmptyTemplate({ name }: { name: string }) {
  return <div className="mn-empty" style={{ minHeight: '100dvh' }}><p className="mn-empty-title">{name}</p><p className="mn-empty-text">This template is being ported.</p></div>;
}
