/**
 * Microsoft Clarity project ID (heatmaps and session recordings). Empty = Clarity is off and the
 * privacy policy does not mention it. Set NEXT_PUBLIC_CLARITY_ID and rebuild to switch both on.
 */
const id = process.env.NEXT_PUBLIC_CLARITY_ID?.trim() ?? '';

// the ID is placed inside a script, so anything but letters and digits is ignored
export const clarityId = /^[a-z0-9]+$/i.test(id) ? id : '';
