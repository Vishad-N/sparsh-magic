/** Posts a form to /api/lead. Resolves to '' when it arrived, otherwise to a message for the visitor. */
export async function sendLead(body: object): Promise<string> {
  try {
    // keepalive: the screen already says thank you, so the request must survive the visitor moving on
    const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true });
    if (res.ok) return '';
    if (res.status === 429) return 'Too many tries from your connection. Please wait a few minutes and send again';
  } catch {
    // offline or the connection dropped
  }
  return 'That did not send. Your details are still here, so please try again';
}

/** For a ref on the error message: brings it into view when the form comes back. */
export const reveal = (el: HTMLElement | null) => el?.scrollIntoView({ block: 'nearest' });
