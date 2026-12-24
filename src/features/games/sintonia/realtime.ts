export {
  applyRemoteSintoniaRevealStep,
  clearRemoteSintoniaState,
  finishRemoteSintoniaRound,
  initializeRemoteSintoniaRound,
  remoteSintoniaStateExists,
  setRemoteSintoniaDeviceReady,
  setRemoteSintoniaOrder,
  setRemoteSintoniaPhase,
  startRemoteSintoniaReveal,
  subscribeRemoteSintoniaState,
  updateRemoteSintoniaTheme,
} from '@/src/features/games/sintonia/realtime/sintoniaRealtimeService';
export type { SubscribeSintoniaParams } from '@/src/features/games/sintonia/realtime/sintoniaRealtimeService';
export type {
  RemoteSintoniaPlayer,
  SintoniaRealtimeState,
} from '@/src/features/games/sintonia/realtime/sintoniaRealtimeSchema';
