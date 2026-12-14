import { useState } from 'react';

export default function ErrorBoundaryTrigger() {
  const [error, setError] = useState<Error | null>(null);

  if (error) {
    throw error;
  }

  const handleClick = () => {
    try {
      throw new Error('ErrorBoundaryTrigger');
    } catch (err) {
      if (err instanceof Error) {
        setError(err);
      }
    }
  };
  return <button onClick={handleClick}>Error Boundary Test</button>;
}
