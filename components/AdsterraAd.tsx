// components/AdsterraAd.tsx
"use client";

import { ADS } from "@/lib/ads";

interface AdsterraAdProps {
  adKey?: string;
  width?: number;
  height?: number;
  className?: string;
  ref?: React.Ref<HTMLIFrameElement>;
}

/** The Adsterra banner code in a frame of its own, so several on one page do not disturb each other. */
export function AdsterraAd({
  adKey = ADS.banner.key,
  width = 300,
  height = 250,
  className = "",
  ref,
}: AdsterraAdProps) {
  const scriptSrc =
    adKey === ADS.banner.key
      ? ADS.banner.src
      : `https://dessertaskingfund.com/${adKey}/invoke.js`;

  const adHtml = `
    <!DOCTYPE html>
    <html>
      <head>
        <style>
          /* Same scheme as the page: otherwise browsers paint an empty frame white. */
          html { color-scheme: dark; }
          body {
            margin: 0;
            padding: 0;
            overflow: hidden;
            background: transparent;
            display: flex;
            justify-content: center;
            align-items: center;
          }
        </style>
      </head>
      <body>
        <script type="text/javascript">
          atOptions = {
            'key' : '${adKey}',
            'format' : 'iframe',
            'height' : ${height},
            'width' : ${width},
            'params' : {}
          };
        </script>
        <script data-cfasync="false" src="${scriptSrc}" onerror="document.documentElement.dataset.failed = ''"></script>
      </body>
    </html>
  `;

  return (
    <iframe
      ref={ref}
      title="Advertisement"
      srcDoc={adHtml}
      width={width}
      height={height}
      className={className}
      style={{ border: 0, overflow: "hidden" }}
    />
  );
}
