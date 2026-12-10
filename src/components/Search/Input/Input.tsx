import type { InputProps } from './types.ts';

import styles from './Input.module.scss';

export default function Input(props: InputProps) {
  const { className, ...rest } = props;
  return <input className={`${styles.input} ${className ?? ''}`} {...rest} />;
}
