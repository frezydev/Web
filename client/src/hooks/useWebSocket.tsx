import { createContext, useContext, useState, useEffect, ReactNode, useCallback } from "react";
import type { ChatMessageWithUser } from "@shared/schema";
import { useAuth } from "./useAuth";

interface WebSocketContextType {
  isConnected: boolean;
  sendMessage: (content: string) => void;
  messages: ChatMessageWithUser[];
  onlineUsers: number;
}

const WebSocketContext = createContext<WebSocketContextType | undefined>(undefined);

export function WebSocketProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [socket, setSocket] = useState<WebSocket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessageWithUser[]>([]);
  const [onlineUsers, setOnlineUsers] = useState(0);

  const sendMessage = useCallback((content: string) => {
    if (socket && isConnected && user) {
      socket.send(JSON.stringify({
        type: 'chat_message',
        content,
        userId: user.id
      }));
    }
  }, [socket, isConnected, user]);

  useEffect(() => {
    if (!user) {
      if (socket) {
        socket.close();
        setSocket(null);
      }
      setIsConnected(false);
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${window.location.host}/ws?userId=${user.id}`;
    
    const ws = new WebSocket(wsUrl);
    
    ws.onopen = () => {
      setIsConnected(true);
      console.log('WebSocket connected');
    };

    ws.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.type === 'new_message') {
          setMessages(prev => [...prev, data.message]);
        } else if (data.type === 'user_count') {
          setOnlineUsers(data.count);
        }
      } catch (error) {
        console.error('WebSocket message parse error:', error);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      console.log('WebSocket disconnected');
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    setSocket(ws);

    return () => {
      ws.close();
    };
  }, [user]);

  // Load initial messages
  useEffect(() => {
    if (user) {
      fetch('/api/chat/messages')
        .then(res => res.json())
        .then(data => setMessages(data))
        .catch(console.error);
    }
  }, [user]);

  return (
    <WebSocketContext.Provider value={{ isConnected, sendMessage, messages, onlineUsers }}>
      {children}
    </WebSocketContext.Provider>
  );
}

export function useWebSocket() {
  const context = useContext(WebSocketContext);
  if (context === undefined) {
    throw new Error("useWebSocket must be used within a WebSocketProvider");
  }
  return context;
}
