import { useEffect, useRef, useState } from "react";
import { useWebSocket } from "@/hooks/useWebSocket";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Send, Circle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

export default function ChatView() {
  const { user } = useAuth();
  const { isConnected, sendMessage, messages, onlineUsers } = useWebSocket();
  const [messageInput, setMessageInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = () => {
    if (!messageInput.trim()) return;
    
    sendMessage(messageInput.trim());
    setMessageInput("");
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const isSystemMessage = (message: any) => {
    return message.user.username === 'system';
  };

  if (!user) return null;

  return (
    <div className="h-[600px] max-w-4xl mx-auto">
      <Card className="h-full flex flex-col">
        {/* Chat Header */}
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
                Global Chat
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Connected users: <span className="font-medium" data-testid="text-online-users">{onlineUsers || 0}</span>
              </p>
            </div>
            <div className="flex items-center gap-2">
              <Circle className={cn(
                "w-2 h-2 rounded-full",
                isConnected ? "text-success fill-success" : "text-slate-400 fill-slate-400"
              )} />
              <Badge variant={isConnected ? "default" : "secondary"} data-testid="badge-connection-status">
                {isConnected ? "Online" : "Offline"}
              </Badge>
            </div>
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-white dark:bg-slate-900" data-testid="chat-messages-container">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-slate-500 dark:text-slate-400">
              <Info className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg font-medium mb-2">Welcome to Global Chat!</p>
              <p className="text-sm text-center">
                Connect with other users, share tips, and celebrate completed tasks together.
              </p>
            </div>
          )}

          {messages.map((message, index) => {
            const isCurrentUser = message.user.id === user.id;
            const isSystem = isSystemMessage(message);

            if (isSystem) {
              return (
                <div key={`${message.id}-${index}`} className="flex items-start gap-3 justify-center">
                  <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 rounded-full px-3 py-2 text-sm">
                    <div className="w-6 h-6 bg-slate-200 dark:bg-slate-700 rounded-full flex items-center justify-center">
                      <Info className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                    </div>
                    <span className="text-slate-600 dark:text-slate-400 italic" data-testid={`text-system-message-${message.id}`}>
                      {message.content}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-500">
                      {formatTime(message.createdAt.toString())}
                    </span>
                  </div>
                </div>
              );
            }

            return (
              <div 
                key={`${message.id}-${index}`}
                className={cn(
                  "flex items-start gap-3",
                  isCurrentUser && "flex-row-reverse"
                )}
              >
                <Avatar className="w-8 h-8 flex-shrink-0">
                  <AvatarImage 
                    src={message.user.avatar || undefined} 
                    alt={message.user.username} 
                  />
                  <AvatarFallback>
                    {message.user.username[0].toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                
                <div className={cn("flex-1", isCurrentUser && "text-right")}>
                  <div className={cn(
                    "flex items-center gap-2 mb-1",
                    isCurrentUser && "justify-end"
                  )}>
                    <span className="font-medium text-slate-800 dark:text-slate-100 text-sm" data-testid={`text-message-username-${message.id}`}>
                      {isCurrentUser ? "You" : message.user.username}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400" data-testid={`text-message-time-${message.id}`}>
                      {formatTime(message.createdAt.toString())}
                    </span>
                  </div>
                  
                  <div className={cn(
                    "inline-block max-w-xs lg:max-w-md px-3 py-2 rounded-lg text-sm break-words",
                    isCurrentUser 
                      ? "bg-primary text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200"
                  )}>
                    <p data-testid={`text-message-content-${message.id}`}>
                      {message.content}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Chat Input */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
          <div className="flex gap-2">
            <Input
              type="text"
              value={messageInput}
              onChange={(e) => setMessageInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Type your message..."
              className="flex-1"
              disabled={!isConnected}
              data-testid="input-chat-message"
            />
            <Button 
              onClick={handleSendMessage}
              disabled={!messageInput.trim() || !isConnected}
              size="sm"
              data-testid="button-send-message"
            >
              <Send className="w-4 h-4" />
            </Button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
            Be respectful and follow community guidelines
          </p>
        </div>
      </Card>
    </div>
  );
}
