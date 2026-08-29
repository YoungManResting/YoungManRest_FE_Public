export type MandalartCell = {
  gridIndex: number;
  cellIndex: number;
  content: string;
};

export type MandalartResponse = {
  cells: MandalartCell[];
};
