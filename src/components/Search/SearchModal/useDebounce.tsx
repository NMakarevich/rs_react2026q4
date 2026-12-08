import { useCallback, useState } from 'react';

export default function useDebounce(delay: number) {
  const [value, setValue] = useState<string>('');
  const [timerId, setTimerId] = useState<null | ReturnType<typeof setTimeout>>();

  const debounceInput = useCallback(
    (searchTerm: string) => {
      if (timerId) {
        clearTimeout(timerId);
        setTimerId(null);
      }
      setTimerId(setTimeout(() => setValue(searchTerm), delay));
    },
    [delay, timerId],
  );

  return { value, debounceInput } as const;
}
