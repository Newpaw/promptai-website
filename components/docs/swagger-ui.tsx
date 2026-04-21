"use client";

import Script from "next/script";
import { useCallback, useState } from "react";

type SwaggerUiProps = {
  specUrl: string;
};

type SwaggerUiBundleFactory = (config: Record<string, unknown>) => unknown;

declare global {
  interface Window {
    SwaggerUIBundle?: SwaggerUiBundleFactory;
  }
}

export function SwaggerUi({ specUrl }: SwaggerUiProps) {
  const [scriptReady, setScriptReady] = useState(false);

  const mountSwagger = useCallback(() => {
    if (!window.SwaggerUIBundle) return;
    window.SwaggerUIBundle({
      url: specUrl,
      dom_id: "#swagger-ui",
      deepLinking: true,
      displayRequestDuration: true,
      persistAuthorization: true,
      tryItOutEnabled: true,
      supportedSubmitMethods: ["get", "post", "put", "delete"],
      layout: "BaseLayout"
    });
  }, [specUrl]);

  return (
    <>
      <Script
        src="https://cdn.jsdelivr.net/npm/swagger-ui-dist@5/swagger-ui-bundle.js"
        strategy="afterInteractive"
        onReady={() => {
          setScriptReady(true);
          mountSwagger();
        }}
      />
      <div id="swagger-ui" className="min-h-[640px] bg-white" />
      {!scriptReady ? (
        <p className="p-4 text-sm text-graphite-700">Nacitam Swagger UI...</p>
      ) : null}
    </>
  );
}
