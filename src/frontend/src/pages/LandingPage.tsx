import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Heart, MessageCircle, Sparkles, Shield } from 'lucide-react';

export default function LandingPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50">
      {/* Header */}
      <header className="container mx-auto px-4 py-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-8 w-8 fill-pink-500 text-pink-500" />
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              HeartLink
            </span>
          </div>
          <Button onClick={login} disabled={isLoggingIn} size="lg" className="rounded-full">
            {isLoggingIn ? 'Connecting...' : 'Get Started'}
          </Button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="container mx-auto px-4 py-16 md:py-24">
        <div className="flex flex-col items-center text-center">
          <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-white/80 px-4 py-2 shadow-sm backdrop-blur-sm">
            <Sparkles className="h-4 w-4 text-purple-600" />
            <span className="text-sm font-medium text-purple-600">Secure Dating on the Blockchain</span>
          </div>

          <h1 className="mb-6 max-w-4xl text-5xl font-bold leading-tight tracking-tight md:text-6xl lg:text-7xl">
            Find Your Perfect{' '}
            <span className="bg-gradient-to-r from-pink-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              Match
            </span>
          </h1>

          <p className="mb-12 max-w-2xl text-lg text-muted-foreground md:text-xl">
            Connect with amazing people in a secure, private environment. Your data stays yours, powered by Internet
            Identity.
          </p>

          <div className="mb-16 flex flex-col gap-4 sm:flex-row">
            <Button onClick={login} disabled={isLoggingIn} size="lg" className="rounded-full px-8 text-lg">
              {isLoggingIn ? 'Connecting...' : 'Start Matching'}
            </Button>
          </div>

          {/* Hero Image */}
          <div className="relative w-full max-w-4xl">
            <div className="aspect-[2/1] overflow-hidden rounded-3xl bg-gradient-to-br from-pink-200 via-purple-200 to-blue-200 shadow-2xl">
              <img
                src="/assets/generated/hero-dating.dim_800x400.png"
                alt="Dating app preview"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        {/* Features */}
        <div className="mt-24 grid gap-8 md:grid-cols-3">
          <div className="flex flex-col items-center rounded-2xl bg-white/80 p-8 text-center shadow-sm backdrop-blur-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-pink-500 to-pink-600">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Smart Matching</h3>
            <p className="text-muted-foreground">
              Discover profiles that match your interests and preferences with our intelligent matching system.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-white/80 p-8 text-center shadow-sm backdrop-blur-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-purple-500 to-purple-600">
              <MessageCircle className="h-8 w-8 text-white" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Instant Messaging</h3>
            <p className="text-muted-foreground">
              Chat with your matches in real-time and build meaningful connections.
            </p>
          </div>

          <div className="flex flex-col items-center rounded-2xl bg-white/80 p-8 text-center shadow-sm backdrop-blur-sm">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-blue-600">
              <Shield className="h-8 w-8 text-white" />
            </div>
            <h3 className="mb-2 text-xl font-semibold">Secure & Private</h3>
            <p className="text-muted-foreground">
              Your data is protected with Internet Identity. No passwords, complete privacy.
            </p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="container mx-auto px-4 py-8 text-center">
        <p className="text-sm text-muted-foreground">
          © 2025. Built with <Heart className="inline h-4 w-4 fill-pink-500 text-pink-500" /> using{' '}
          <a href="https://caffeine.ai" target="_blank" rel="noopener noreferrer" className="hover:underline">
            caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
