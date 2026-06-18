export type LwIconStyle = 'solid' | 'regular' | 'brands';
export type LwIconSize = 'small' | 'medium' | 'large' | 'inherit';

export type LwIconSymbol = {
  id: string;
  viewBox: string;
  body: string;
};

export type LwIconSymbolMap = Record<string, LwIconSymbol>;
