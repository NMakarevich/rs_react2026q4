import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import SearchModal from './SearchModal/SearchModal.tsx';
import type { CityType } from './SearchResults/types.ts';

export default function Search() {
  const [city, setCity] = useState<CityType>();
  const [showModal, setShowModal] = useState(false);

  const showSearchModal = useCallback(() => {
    setShowModal(true);
  }, []);

  return (
    <>
      <input defaultValue={city?.name} onFocus={showSearchModal} />
      {showModal &&
        createPortal(
          <SearchModal onCloseModal={() => setShowModal(false)} setCity={setCity} />,
          document.body,
        )}
    </>
  );
}
