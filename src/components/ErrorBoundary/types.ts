import type { ReactNode } from 'react';

export type ErrorBoundaryProps = { children: ReactNode | ReactNode[] };
export type ErrorBoundaryState = { hasError: boolean; error: string };
