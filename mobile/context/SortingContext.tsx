import React, {
  createContext,
  DispatchWithoutAction,
  ReactElement,
  useContext,
  useReducer,
} from 'react';

export enum LotteryListSortingOptions {
  Ascending,
  Descending,
}

export interface LotteriesSortingContextValue {
  selectedSorting: LotteryListSortingOptions;
  switchSorting: DispatchWithoutAction;
}

const sortingReducer = (state: LotteryListSortingOptions) => {
  return state === LotteryListSortingOptions.Ascending
    ? LotteryListSortingOptions.Descending
    : LotteryListSortingOptions.Ascending;
};

const LotteriesSortingContext = createContext<
  LotteriesSortingContextValue | undefined
>(undefined);

export const LotteriesSortingContextProvider = ({
  children,
}: {
  children: ReactElement;
}) => {
  const [selectedSorting, switchSorting] = useReducer(
    sortingReducer,
    LotteryListSortingOptions.Ascending,
  );

  const value: LotteriesSortingContextValue = {
    selectedSorting,
    switchSorting,
  };

  return (
    <LotteriesSortingContext.Provider value={value}>
      {children}
    </LotteriesSortingContext.Provider>
  );
};

export const useLotteriesSortingContext = () => {
  const context = useContext(LotteriesSortingContext);

  if (context === undefined) {
    throw new Error(
      'useLotteriesSortingContext must be used within a LotteriesSortingContextProvider',
    );
  }

  return context;
};
