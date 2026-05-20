export const normalizePrize = (prize: string) => {
  return Number.parseFloat(prize.replace('$', ''));
};
