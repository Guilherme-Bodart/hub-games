import { assignUniqueAvatarIds } from '@/src/features/lobby/avatarPool';
import {
  addRemotePlayer,
  removeRemotePlayer,
  toggleRemotePlayerReady,
  updateRemoteLobbyGame,
  updateRemoteLobbySettings,
} from '@/src/features/lobby/firebaseRealtime';
import {
  LOBBY_SETTINGS_KEYS,
  getDefaultLobbyGameSettings,
  normalizeLobbyGameSettings,
  resolveAllowLocalPlayers,
} from '@/src/features/lobby/gameSettings';
import { doesLobbyGameSupportOnlineSync } from '@/src/features/lobby/lobbyGameMeta';
import {
  clearStoredRemoteSessionContext,
  getStoredPreferredNickname,
  persistPreferredNickname,
  persistRemoteSessionContext,
} from '@/src/features/lobby/lobbyPersistenceService';
import {
  clearRemoteSubscriptions,
  executeRemoteAction,
  getRemoteSessionContext,
  setRemoteSessionContext,
} from '@/src/features/lobby/lobbyRealtimeService';
import {
  clearRemoteStartFlow,
  createRemoteSessionFlow,
  joinRemoteSessionFlow,
  restoreRemoteSessionIfAny,
  scheduleRemoteStartFlow,
} from '@/src/features/lobby/lobbySessionRemoteFlows';
import type {
  LobbySessionActions,
  LobbyStoreGet,
  LobbyStoreSet,
} from '@/src/features/lobby/lobbySession.types';
import {
  countPlayers,
  createRoomCode,
  getMaxPlayersForLobby,
  isLocalDeviceHost,
  normalizeLobbyWithCurrentPlayers,
  withAddedLocalPlayer,
  withRemovedLocalPlayer,
  withToggledPlayerReady,
} from '@/src/features/lobby/lobbySessionUtils';
import { buildInitialHybridLobby } from '@/src/features/lobby/mockState';
import type { LobbyGameSettings } from '@/src/features/lobby/types';

const setRealtimeError = (set: LobbyStoreSet, message: string): void => {
  set({
    realtimeStatus: 'error',
    realtimeError: message,
  });
};

export const buildLobbySessionActions = (
  set: LobbyStoreSet,
  get: LobbyStoreGet
): LobbySessionActions => ({
  getPreferredNickname: async () => getStoredPreferredNickname(),
  setPreferredNickname: async (nickname) => {
    await persistPreferredNickname(nickname);
  },
  selectGame: (gameId) => set({ selectedGameId: gameId }),
  startSession: (gameId, mode) => {
    clearRemoteSubscriptions();
    setRemoteSessionContext(null);
    void clearStoredRemoteSessionContext().catch(() => undefined);
    const nextRoomCode = mode === 'remote' ? createRoomCode() : '';

    set({
      selectedGameId: gameId,
      selectedMode: mode,
      lobby: assignUniqueAvatarIds(buildInitialHybridLobby(gameId, mode, nextRoomCode)),
      realtimeStatus: 'idle',
      realtimeError: null,
      sessionRestoreStatus: 'ready',
    });
  },
  endSession: () => {
    clearRemoteSubscriptions();
    setRemoteSessionContext(null);
    void clearStoredRemoteSessionContext().catch(() => undefined);
    set({
      selectedGameId: null,
      selectedMode: null,
      lobby: null,
      realtimeStatus: 'idle',
      realtimeError: null,
      sessionRestoreStatus: 'ready',
    });
  },
  restoreRemoteSessionIfAny: () => restoreRemoteSessionIfAny(set, get),
  createRemoteSession: (gameId, options) => createRemoteSessionFlow(set, get, gameId, options),
  joinRemoteSession: (roomCode, options) => joinRemoteSessionFlow(set, get, roomCode, options),
  updateGameSettings: (nextSettings) => {
    const lobby = get().lobby;
    if (!lobby) return;

    const sanitizedPatch = Object.entries(nextSettings).reduce<LobbyGameSettings>(
      (accumulator, [key, value]) => {
        if (value !== undefined) accumulator[key] = value;
        return accumulator;
      },
      {}
    );

    const mergedSettings = normalizeLobbyGameSettings(
      lobby.gameId,
      { ...lobby.gameSettings, ...sanitizedPatch },
      countPlayers(lobby)
    );

    if (lobby.mode === 'remote') {
      const session = getRemoteSessionContext();
      if (!session || !isLocalDeviceHost(lobby)) return;
      executeRemoteAction(
        () => updateRemoteLobbySettings(session.roomCode, mergedSettings),
        'Falha ao atualizar configurações da sala.',
        (message) => setRealtimeError(set, message),
        { maxAttempts: 3 }
      );
      return;
    }

    set((state) =>
      state.lobby
        ? { ...state, lobby: normalizeLobbyWithCurrentPlayers({ ...state.lobby, gameSettings: mergedSettings }) }
        : state
    );
  },
  scheduleRemoteStart: (startAt) => scheduleRemoteStartFlow(set, get, startAt),
  switchLobbyGame: (gameId) => {
    const lobby = get().lobby;
    if (!lobby || lobby.gameId === gameId) {
      return;
    }

    const totalPlayers = countPlayers(lobby);
    const mergedSettings = normalizeLobbyGameSettings(
      gameId,
      {
        ...getDefaultLobbyGameSettings(gameId, totalPlayers),
        [LOBBY_SETTINGS_KEYS.allowLocalPlayers]: lobby.gameSettings[LOBBY_SETTINGS_KEYS.allowLocalPlayers],
        [LOBBY_SETTINGS_KEYS.actionAuthorityMode]: lobby.gameSettings[LOBBY_SETTINGS_KEYS.actionAuthorityMode],
      },
      totalPlayers
    );

    if (lobby.mode === 'remote') {
      const session = getRemoteSessionContext();
      if (!session || !isLocalDeviceHost(lobby)) return;
      const connectedDevicesCount = lobby.devices.filter((device) => device.isConnected).length;
      const isOnlineOnlyOrMultiDevice =
        !resolveAllowLocalPlayers(lobby.gameSettings) || connectedDevicesCount > 1;
      if (isOnlineOnlyOrMultiDevice && !doesLobbyGameSupportOnlineSync(gameId)) {
        setRealtimeError(set, 'Este jogo está disponível apenas no modo presencial (1 celular).');
        return;
      }

      executeRemoteAction(
        () => updateRemoteLobbyGame(session.roomCode, gameId, mergedSettings),
        'Falha ao trocar o jogo da sala.',
        (message) => setRealtimeError(set, message),
        { maxAttempts: 3 }
      );
      void persistRemoteSessionContext({ ...session, gameId }).catch(() => undefined);
      return;
    }

    set((state) => {
      if (!state.lobby) {
        return state;
      }
      return {
        ...state,
        selectedGameId: gameId,
        lobby: normalizeLobbyWithCurrentPlayers({
          ...state.lobby,
          gameId,
          gameSettings: mergedSettings,
          startAt: null,
        }),
      };
    });
  },
  clearRemoteStart: () => clearRemoteStartFlow(set, get),
  addPlayerToSelectedDevice: (name) => {
    const lobby = get().lobby;
    if (!lobby) {
      return;
    }

    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }

    const localDevice = lobby.devices.find((device) => device.id === lobby.selectedDeviceId);
    if (!resolveAllowLocalPlayers(lobby.gameSettings) && (localDevice?.players.length ?? 0) >= 1) {
      setRealtimeError(set, 'Esta sala está no modo Apenas Online (1 jogador por celular).');
      return;
    }

    if (lobby.mode === 'remote') {
      const session = getRemoteSessionContext();
      const totalPlayers = countPlayers(lobby);
      const maximumPlayers = getMaxPlayersForLobby(lobby);

      if (!session || totalPlayers >= maximumPlayers) {
        setRealtimeError(
          set,
          totalPlayers >= maximumPlayers
            ? `Limite da sala atingido (${maximumPlayers}).`
            : 'Conexão remota indisponível.'
        );
        return;
      }

      executeRemoteAction(
        () => addRemotePlayer(session.roomCode, session.deviceId, trimmed),
        'Falha ao adicionar jogador remoto.',
        (message) => setRealtimeError(set, message),
        { maxAttempts: 1 }
      );
      return;
    }

    set((state) => {
      if (!state.lobby) {
        return state;
      }

      const localLobby = state.lobby;
      if (countPlayers(localLobby) >= getMaxPlayersForLobby(localLobby)) {
        return state;
      }

      return { ...state, lobby: withAddedLocalPlayer(localLobby, trimmed) };
    });
  },
  togglePlayerReady: (playerId) => {
    const lobby = get().lobby;
    if (!lobby) {
      return;
    }

    if (lobby.mode === 'remote') {
      const session = getRemoteSessionContext();
      const localDevice = lobby.devices.find((device) => device.id === lobby.selectedDeviceId);
      const ownsPlayer = localDevice?.players.some((player) => player.id === playerId);

      if (!ownsPlayer || !session) {
        return;
      }

      executeRemoteAction(
        () => toggleRemotePlayerReady(session.roomCode, session.deviceId, playerId),
        'Falha ao atualizar status de pronto.',
        (message) => setRealtimeError(set, message),
        { maxAttempts: 1 }
      );
      return;
    }

    set((state) => {
      if (!state.lobby) {
        return state;
      }

      return {
        ...state,
        lobby: withToggledPlayerReady(state.lobby, playerId),
      };
    });
  },
  removePlayer: (playerId) => {
    const lobby = get().lobby;
    if (!lobby) {
      return;
    }

    if (lobby.mode === 'remote') {
      const session = getRemoteSessionContext();
      const localDevice = lobby.devices.find((device) => device.id === lobby.selectedDeviceId);
      const targetPlayer = localDevice?.players.find((player) => player.id === playerId);

      if (!targetPlayer || targetPlayer.isHost || !session) {
        return;
      }

      executeRemoteAction(
        () => removeRemotePlayer(session.roomCode, session.deviceId, playerId),
        'Falha ao remover jogador remoto.',
        (message) => setRealtimeError(set, message),
        { maxAttempts: 2 }
      );
      return;
    }

    set((state) => {
      if (!state.lobby) {
        return state;
      }

      return {
        ...state,
        lobby: withRemovedLocalPlayer(state.lobby, playerId),
      };
    });
  },
});
