import type { ComponentPropsWithoutRef, RefObject } from 'react';

export type InputProps = {
  className?: string;
  ref?: RefObject<HTMLInputElement | null>;
} & ComponentPropsWithoutRef<'input'>;
