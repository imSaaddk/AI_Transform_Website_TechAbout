import { useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { captureReferral } from '../../utils/affiliateStore';
import { trackReferralClick } from '../../utils/affiliateApi';

/** Renders nothing. Stores the affiliate referral from ?ref=CODE on any page. */
export default function ReferralCapture() {
  const [searchParams] = useSearchParams();
  const ref = searchParams.get('ref');

  useEffect(() => {
    if (ref && captureReferral(ref)) trackReferralClick(ref);
  }, [ref]);

  return null;
}
