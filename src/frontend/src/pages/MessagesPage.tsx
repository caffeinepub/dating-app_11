import { useState } from 'react';
import { useGetConversations, useSendMessage } from '../hooks/useQueries';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { MessageCircle, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Principal } from '@icp-sdk/core/principal';
import type { Message } from '../backend';

export default function MessagesPage() {
  const { data: conversations = [], isLoading } = useGetConversations();
  const sendMutation = useSendMessage();
  const [selectedConversation, setSelectedConversation] = useState<Principal | null>(null);
  const [messageInput, setMessageInput] = useState('');

  const selectedMessages = conversations.find(([user]) => user.toString() === selectedConversation?.toString())?.[1] || [];

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageInput.trim() || !selectedConversation) return;

    try {
      await sendMutation.mutateAsync({
        recipient: selectedConversation,
        content: messageInput.trim(),
      });
      setMessageInput('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to send message');
    }
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading conversations...</p>
        </div>
      </div>
    );
  }

  if (conversations.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <div className="text-center">
          <MessageCircle className="mx-auto mb-4 h-16 w-16 text-blue-500" />
          <h2 className="mb-2 text-2xl font-bold">No Messages Yet</h2>
          <p className="text-muted-foreground">Start chatting with your matches!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full">
      {/* Conversations List */}
      <div className="w-full border-r bg-white/50 md:w-80">
        <div className="border-b p-4">
          <h2 className="text-xl font-bold">Messages</h2>
        </div>
        <ScrollArea className="h-[calc(100%-73px)]">
          {conversations.map(([user, messages]) => {
            const lastMessage = messages[messages.length - 1];
            return (
              <button
                key={user.toString()}
                onClick={() => setSelectedConversation(user)}
                className={`w-full border-b p-4 text-left transition-colors hover:bg-muted/50 ${
                  selectedConversation?.toString() === user.toString() ? 'bg-muted' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
                    <AvatarFallback>U</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 overflow-hidden">
                    <p className="font-medium">Match</p>
                    {lastMessage && (
                      <p className="truncate text-sm text-muted-foreground">{lastMessage.content}</p>
                    )}
                  </div>
                </div>
              </button>
            );
          })}
        </ScrollArea>
      </div>

      {/* Chat Area */}
      <div className="flex flex-1 flex-col">
        {selectedConversation ? (
          <>
            <div className="border-b bg-white/50 p-4">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarImage src="/assets/generated/default-avatar.dim_200x200.png" />
                  <AvatarFallback>U</AvatarFallback>
                </Avatar>
                <div>
                  <p className="font-medium">Match</p>
                  <p className="text-xs text-muted-foreground">Active now</p>
                </div>
              </div>
            </div>

            <ScrollArea className="flex-1 p-4">
              <div className="space-y-4">
                {selectedMessages.map((message, index) => {
                  const isOwn = message.sender.toString() === selectedConversation.toString() ? false : true;
                  return (
                    <div key={index} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                      <div
                        className={`max-w-[70%] rounded-2xl px-4 py-2 ${
                          isOwn
                            ? 'bg-gradient-to-br from-pink-500 to-purple-600 text-white'
                            : 'bg-muted text-foreground'
                        }`}
                      >
                        <p>{message.content}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </ScrollArea>

            <form onSubmit={handleSendMessage} className="border-t bg-white/50 p-4">
              <div className="flex gap-2">
                <Input
                  value={messageInput}
                  onChange={(e) => setMessageInput(e.target.value)}
                  placeholder="Type a message..."
                  className="flex-1"
                />
                <Button type="submit" size="icon" disabled={sendMutation.isPending || !messageInput.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </form>
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center text-muted-foreground">
              <MessageCircle className="mx-auto mb-2 h-12 w-12" />
              <p>Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
