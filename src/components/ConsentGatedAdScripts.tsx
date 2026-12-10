"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { hasAdConsent } from "./CookieBanner";

// Google's EU User Consent Policy (and GDPR/ePrivacy generally) require
// consent *before* advertising/measurement cookies are set - so these only
// render after the visitor has accepted the cookie banner, not on page load.
export default function ConsentGatedAdScripts({
  adsenseClient,
  metaPixelId,
}: {
  adsenseClient?: string;
  metaPixelId?: string;
}) {
  const [consented, setConsented] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setConsented(hasAdConsent());
  }, []);

  if (!consented) return null;

  return (
    <>
      {adsenseClient && (
        <Script
          async
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClient}`}
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      )}
      {metaPixelId && (
        <Script id="meta-pixel" strategy="afterInteractive">
          {`
            !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;
            n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,
            document,'script','https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${metaPixelId}');
            fbq('track', 'PageView');
          `}
        </Script>
      )}
    </>
  );
}
