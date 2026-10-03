import { Room } from './rooms';
import { Need } from './needs';

export interface RoomDetail extends Room {
  needs: Need[];
}

export const getRoomDetail = (_roomId: string, _needs: Need[]): RoomDetail | undefined => {
  return undefined;
};
