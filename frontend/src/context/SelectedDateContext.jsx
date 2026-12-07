
import { createContext, useContext, useState } from 'react';

const SelectedDateContext = createContext(null);

export function getLocalDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
}

export function SelectedDateProvider({ children }) {
  const [selectedDate, setSelectedDate] = useState(() =>
    getLocalDate()
  );

  return (
    <SelectedDateContext.Provider
      value={{
        selectedDate,
        setSelectedDate,
        today: getLocalDate()
      }}
    >
      {children}
    </SelectedDateContext.Provider>
  );
}

export function useSelectedDate() {
  const context = useContext(SelectedDateContext);

  if (!context) {
    throw new Error(
      'useSelectedDate must be used inside SelectedDateProvider'
    );
  }

  return context;
}
