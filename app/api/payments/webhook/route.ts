import { run } from '@/lib/payments/route';
import { handleWebhook } from '@/lib/payments/service';

/** Razorpay → us. The raw body is needed for the signature, so do not parse first. */
export async function POST(req: Request) {
  const raw = await req.text();
  return run((deps) => handleWebhook(raw, req.headers.get('x-razorpay-signature') ?? '', deps));
}
