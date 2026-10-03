export interface Need {
  id: string;
  roomId: string;
  name: string;
  targetAmount: number;
  currentAmount: number;
}

export const NEEDS: Need[] = [
  { id: 'n1', roomId: 'r1', name: 'Cat Dinding', targetAmount: 500000, currentAmount: 100000 },
  { id: 'n2', roomId: 'r1', name: 'Lampu LED', targetAmount: 200000, currentAmount: 0 },
];
