"use client";

import "./globals.css";
import ErrorRecovery, { type ErrorRecoveryProps } from "./components/site/ErrorRecovery";

export default function GlobalError(props: ErrorRecoveryProps) {
  return (
    <html lang="en">
      <body>
        <main>
          <ErrorRecovery {...props} />
        </main>
      </body>
    </html>
  );
}
