export function supportsPhoneMotion({
  secureContext,
  deviceMotionEvent,
  userAgent = "",
  mobile,
}) {
  const phone =
    mobile === true ||
    /iPhone|iPod|Android.*Mobile|Windows Phone/i.test(userAgent);
  return Boolean(secureContext && deviceMotionEvent && phone);
}
