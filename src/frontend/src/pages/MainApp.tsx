import { useState } from 'react';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, User, LogOut } from 'lucide-react';
import DiscoverPage from './DiscoverPage';
import MatchesPage from './MatchesPage';
import MessagesPage from './MessagesPage';
import ProfilePage from './ProfilePage';

type Tab = 'discover' | 'matches' | 'messages' | 'profile';

export default function MainApp() {
  const [activeTab, setActiveTab] = useState<Tab>('discover');
  const { clear } = useInternetIdentity();
  const queryClient = useQueryClient();

  const handleLogout = async () => {
    await clear();
    queryClient.clear();
  };

  return (
    <div className="flex h-screen flex-col bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex items-center justify-between px-4 py-4">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 fill-pink-500 text-pink-500" />
            <span className="text-xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              HeartLink
            </span>
          </div>
          <Button onClick={handleLogout} variant="ghost" size="sm">
            <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-hidden">
        {activeTab === 'discover' && <DiscoverPage />}
        {activeTab === 'matches' && <MatchesPage />}
        {activeTab === 'messages' && <MessagesPage />}
        {activeTab === 'profile' && <ProfilePage />}
      </main>

      {/* Bottom Navigation */}
      <nav className="border-t bg-white/80 backdrop-blur-sm">
        <div className="container mx-auto flex justify-around px-4 py-3">
          <button
            onClick={() => setActiveTab('discover')}
            className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 transition-colors ${
              activeTab === 'discover' ? 'text-pink-600' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Heart className={`h-6 w-6 ${activeTab === 'discover' ? 'fill-pink-600' : ''}`} />
            <span className="text-xs font-medium">Discover</span>
          </button>
          <button
            onClick={() => setActiveTab('matches')}
            className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 transition-colors ${
              activeTab === 'matches' ? 'text-purple-600' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <Heart className={`h-6 w-6 ${activeTab === 'matches' ? 'fill-purple-600' : ''}`} />
            <span className="text-xs font-medium">Matches</span>
          </button>
          <button
            onClick={() => setActiveTab('messages')}
            className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 transition-colors ${
              activeTab === 'messages' ? 'text-blue-600' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <MessageCircle className={`h-6 w-6 ${activeTab === 'messages' ? 'fill-blue-600' : ''}`} />
            <span className="text-xs font-medium">Messages</span>
          </button>
          <button
            onClick={() => setActiveTab('profile')}
            className={`flex flex-col items-center gap-1 rounded-lg px-4 py-2 transition-colors ${
              activeTab === 'profile' ? 'text-pink-600' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            <User className="h-6 w-6" />
            <span className="text-xs font-medium">Profile</span>
          </button>
        </div>
      </nav>
    </div>
  );
}
