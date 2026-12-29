import { useSyncExternalStore } from 'react';

const PREFER_AI_KEY = 'prefer-ai';

const listeners = new Set<() => void>();
// 저장소를 쓸 수 없는 브라우저에서도 페이지를 떠날 때까지는 선택을 기억한다.
let fallback = true;

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  // 다른 탭에서 바꾼 것도 반영한다.
  window.addEventListener('storage', listener);

  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', listener);
  };
};

const getPreferAi = () => {
  try {
    return localStorage.getItem(PREFER_AI_KEY) !== 'false';
  } catch {
    return fallback;
  }
};

const setPreferAi = (value: boolean) => {
  fallback = value;
  try {
    localStorage.setItem(PREFER_AI_KEY, String(value));
  } catch {
    // 저장하지 못해도 fallback으로 동작한다.
  }
  listeners.forEach((listener) => listener());
};

// 서버는 저장된 값을 알 수 없으므로 기본값인 켜짐으로 그린다.
const getServerPreferAi = () => true;

export const usePreferAi = () => {
  const preferAi = useSyncExternalStore(subscribe, getPreferAi, getServerPreferAi);

  return { preferAi, setPreferAi };
};
