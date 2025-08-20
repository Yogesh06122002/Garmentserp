/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState } from "react";

interface GlobalContextProps {
  startDate: string | null;
  setStartDate: React.Dispatch<React.SetStateAction<string | null>>;
  endDate: string | null;
  setEndDate: React.Dispatch<React.SetStateAction<string | null>>;
  date: string | null;
  setDate: React.Dispatch<React.SetStateAction<string | null>>;
}

const GlobalContext = createContext<GlobalContextProps | undefined>(undefined);

export const GlobalProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [startDate, setStartDate] = useState<string | null>(null);
  const [endDate, setEndDate] = useState<string | null>(null);
  const [date, setDate] = useState<string | null>(null);

  return (
    <GlobalContext.Provider
      value={{ startDate, setStartDate, endDate, setEndDate, date, setDate }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

export const useGlobalContext = () => {
  const context = useContext(GlobalContext);
  if (!context) {
    throw new Error("useGlobalContext must be used within a GlobalProvider");
  }
  return context;
};
