import { useEffect, useRef } from 'react';
import { Client } from '@stomp/stompjs';
import { WS_URL } from '../api/client';

export function useWebSocket({ topics = [], token = null, onMessage, enabled = true }) {
  const callbackRef = useRef(onMessage);
  callbackRef.current = onMessage;

  useEffect(() => {
    if (!enabled || topics.length === 0) return;

    const connectHeaders = {};
    if (token) {
      connectHeaders.Authorization = `Bearer ${token}`;
    }

    const client = new Client({
      brokerURL: WS_URL,
      connectHeaders,
      reconnectDelay: 5000,
      heartbeatIncoming: 10000,
      heartbeatOutgoing: 10000,
      onConnect: () => {
        topics.forEach((topic) => {
          client.subscribe(topic, (msg) => {
            try {
              const parsed = JSON.parse(msg.body);
              callbackRef.current?.(parsed, topic);
            } catch {
              callbackRef.current?.(msg.body, topic);
            }
          });
        });
      },
    });

    client.activate();
    return () => {
      client.deactivate();
    };
  }, [enabled, token, JSON.stringify(topics)]);
}
