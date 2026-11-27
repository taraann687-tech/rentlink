"use client";

import * as React from "react";

export function ScrollToBottom({ dependency }: { dependency: number }) {
  const endRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [dependency]);

  return <div ref={endRef} />;
}
