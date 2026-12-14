import { useState } from 'react';

export default function useLocalStorage<T>(key: string, init: T) {
  const [state, setState] = useState<T>(getFromLocalStorage());

  function getFromLocalStorage() {
    const ls = localStorage.getItem(key);
    if (!ls) {
      return init;
    }
    try {
      return JSON.parse(ls);
    } catch {
      return init;
    }
  }

  function save(data: T) {
    localStorage.setItem(key, JSON.stringify(data));
    setState(data);
  }

  return [state, save] as const;
}
