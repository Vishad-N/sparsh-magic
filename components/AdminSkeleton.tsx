/** Shown while an admin page is still reading its data. */
export default function AdminSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" role="status" style={{ width: 'min(1200px, 100% - 32px)', margin: '32px auto', minHeight: '60vh' }}>
      <span className="skel" style={{ width: 240, height: 28 }} />
      <span className="skel skel-block" />
      <span className="skel skel-block" />
      <span className="skel skel-block" style={{ height: 240 }} />
    </div>
  );
}
