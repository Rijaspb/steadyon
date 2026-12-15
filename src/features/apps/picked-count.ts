// How many apps were picked on "Pick your apps", for the next page. In memory.
let count = 0;

export const setPickedCount = (n: number) => {
  count = n;
};

export const getPickedCount = () => count;
