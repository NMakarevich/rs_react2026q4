import { useCallback, useState } from 'react';
import { createPortal } from 'react-dom';
import SearchModal from './SearchModal/SearchModal.tsx';
import { BASE_URL } from './constants.ts';
import type { CityType } from './City/types.ts';

export default function Search() {
  const [currentCity, setCurrentCity] = useState<CityType>();
  const [showModal, setShowModal] = useState(false);

  const showSearchModal = useCallback(() => {
    setShowModal(true);
  }, []);

  const setCity = useCallback(async (city: CityType) => {
    setCurrentCity(city);
    const url = new URL(`${BASE_URL}/forecast`);
    const params = {
      latitude: city.latitude,
      longitude: city.longitude,
    };
    Object.entries(params).forEach(([key, value]) => {
      url.searchParams.append(key, encodeURI(String(value)));
    });
    const response = await fetch(url, {
      headers: {
        'Access-Control-Allow-Origin': '*',
      },
    });
    const data = await response.json();
    console.log(data);
  }, []);

  return (
    <>
      <input defaultValue={currentCity?.name} onFocus={showSearchModal} />
      {showModal &&
        createPortal(
          <SearchModal onCloseModal={() => setShowModal(false)} setCity={setCity} />,
          document.body,
        )}
    </>
  );
}
