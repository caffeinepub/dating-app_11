import { useGetMatches } from '../hooks/useQueries';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Sparkles } from 'lucide-react';

export default function MatchesPage() {
  const { data: matches = [], isLoading } = useGetMatches();

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Loading matches...</p>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <div className="text-center">
          <Heart className="mx-auto mb-4 h-16 w-16 text-pink-500" />
          <h2 className="mb-2 text-2xl font-bold">No Matches Yet</h2>
          <p className="text-muted-foreground">Start swiping to find your perfect match!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-4">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-6">
          <h1 className="text-3xl font-bold">Your Matches</h1>
          <p className="text-muted-foreground">People who liked you back</p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {matches.map((match) => (
            <Card key={match.id.toString()} className="overflow-hidden transition-shadow hover:shadow-lg">
              <div className="relative aspect-[3/4] overflow-hidden bg-muted">
                {match.photoIds.length > 0 ? (
                  <img
                    src={match.photoIds[0].getDirectURL()}
                    alt="Match"
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <img src="/assets/generated/default-avatar.dim_200x200.png" alt="Default avatar" className="h-24 w-24" />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                  <h3 className="mb-1 text-xl font-bold">Age {match.age.toString()}</h3>
                  <p className="mb-2 line-clamp-2 text-sm">{match.bio}</p>
                  <div className="flex flex-wrap gap-1">
                    {match.interests.slice(0, 3).map((interest, index) => (
                      <Badge key={index} variant="secondary" className="bg-white/20 text-xs text-white backdrop-blur-sm">
                        {interest}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
