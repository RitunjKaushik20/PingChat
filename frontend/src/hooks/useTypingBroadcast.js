import { useCallback, useEffect, useRef } from 'react';
import { socket } from '../socket/socket';

const STOP_DELAY_MS = 1500;

export function useTypingBroadcast() {
  const isTypingRef = useRef(false);
  const timeoutRef = useRef(null);

  const notifyTyping = useCallback(() => {
    if (!isTypingRef.current) {
      isTypingRef.current = true;
      socket.emit('typing:start');
    }

    clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => {
      isTypingRef.current = false;
      socket.emit('typing:stop');
    }, STOP_DELAY_MS);
  }, []);

  const notifyStopped = useCallback(() => {
    clearTimeout(timeoutRef.current);
    if (isTypingRef.current) {
      isTypingRef.current = false;
      socket.emit('typing:stop');
    }
  }, []);

  useEffect(() => () => clearTimeout(timeoutRef.current), []);

  return { notifyTyping, notifyStopped };
}
