import type { CurrentUser } from '@/api/types';

export type AuthStatus = 'loading' | 'authenticated' | 'guest' | 'error';
export type SessionEndReason = 'logout' | 'expired' | 'locked';

export interface AuthState {
  status: AuthStatus;
  user: CurrentUser | null;
  /** Chỉ nằm trong bộ nhớ, không ghi ra localStorage (ADR-0014). */
  accessToken: string | null;
  /** Lỗi khi khôi phục phiên do mạng hoặc máy chủ, không phải do hết phiên. */
  error: unknown;
  endReason: SessionEndReason | null;
}

interface SessionEndEvent {
  reason: SessionEndReason;
  message?: string;
}

// Cờ "từng đăng nhập", không chứa token: khách vãng lai không phải gọi refresh thừa.
export const SESSION_FLAG_KEY = 'rendvyn_has_session';

const INITIAL_STATE: AuthState = {
  status: 'loading',
  user: null,
  accessToken: null,
  error: null,
  endReason: null,
};

let state = INITIAL_STATE;
// Tăng mỗi khi phiên bắt đầu hoặc kết thúc để bỏ kết quả refresh/getMe cũ (CWE-613).
let sessionVersion = 0;
const stateListeners = new Set<() => void>();
const endListeners = new Set<(event: SessionEndEvent) => void>();

function readSessionFlag() {
  try {
    return localStorage.getItem(SESSION_FLAG_KEY) !== null;
  } catch {
    return false;
  }
}

function writeSessionFlag() {
  try {
    localStorage.setItem(SESSION_FLAG_KEY, '1');
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage (Private Mode / iframe).
  }
}

function clearSessionFlag() {
  try {
    localStorage.removeItem(SESSION_FLAG_KEY);
  } catch {
    // Bỏ qua khi trình duyệt chặn localStorage.
  }
}

function setState(patch: Partial<AuthState>) {
  state = { ...state, ...patch };
  stateListeners.forEach((listener) => listener());
}

/** Phiên đăng nhập dùng chung cho axiosClient, AuthContext và SocketProvider. */
export const authSession = {
  getState: () => state,
  getServerState: () => INITIAL_STATE,
  getVersion: () => sessionVersion,

  subscribe(listener: () => void) {
    stateListeners.add(listener);
    return () => {
      stateListeners.delete(listener);
    };
  },

  onEnd(listener: (event: SessionEndEvent) => void) {
    endListeners.add(listener);
    return () => {
      endListeners.delete(listener);
    };
  },

  hasFlag: () => readSessionFlag(),

  setAccessToken: (accessToken: string) => setState({ accessToken }),

  setUser: (user: CurrentUser) => setState({ user }),

  setRestoring: () => setState({ status: 'loading', error: null }),

  setRestoreError: (error: unknown) => setState({ status: 'error', error }),

  setGuest: () => {
    sessionVersion += 1;
    setState({ ...INITIAL_STATE, status: 'guest' });
  },

  start(user: CurrentUser, accessToken: string) {
    sessionVersion += 1;
    writeSessionFlag();
    setState({
      status: 'authenticated',
      user,
      accessToken,
      error: null,
      endReason: null,
    });
  },

  end(reason: SessionEndReason, message?: string) {
    if (state.status === 'guest') return;
    sessionVersion += 1;
    clearSessionFlag();
    setState({ ...INITIAL_STATE, status: 'guest', endReason: reason });
    endListeners.forEach((listener) => listener({ reason, message }));
  },
};
