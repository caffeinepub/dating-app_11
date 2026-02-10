import { useState, useEffect } from 'react';
import { useSearchUserProfiles, useLikeProfile } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, X, Sparkles } from 'lucide-react';
import { toast } from 'sonner';
import type { UserProfile } from '../backend';

export default function DiscoverPage() {
  const { data: profiles = [], isLoading } = useSearchUserProfiles('');
  const likeMutation = useLikeProfile();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMatchAnimation, setShowMatchAnimation] = useState(false);

  const currentProfile = profiles[currentIndex];

  const handleLike = async () => {
    if (!currentProfile) return;

    try {
      const isMatch = await likeMutation.mutateAsync(currentProfile.id);
      if (isMatch) {
        setShowMatchAnimation(true);
        toast.success("It's a match! 🎉");
        setTimeout(() => setShowMatchAnimation(false), 2000);
      } else {
        toast.success('Profile liked!');
      }
      setCurrentIndex((prev) => prev + 1);
    } catch (error: any) {
      if (error.message?.includes('Already liked')) {
        toast.info('You already liked this profile');
        setCurrentIndex((prev) => prev + 1);
      } else {
        toast.error(error.message || 'Failed to like profile');
      }
    }
  };

  const handlePass = () => {
    setCurrentIndex((prev) => prev + 1);
  };

  if (isLoading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-primary border-t-transparent" />
          <p className="text-muted-foreground">Finding matches...</p>
        </div>
      </div>
    );
  }

  if (!currentProfile || currentIndex >= profiles.length) {
    return (
      <div className="flex h-full items-center justify-center p-4">
        <div className="text-center">
          <Sparkles className="mx-auto mb-4 h-16 w-16 text-purple-500" />
          <h2 className="mb-2 text-2xl font-bold">No More Profiles</h2>
          <p className="text-muted-foreground">Check back later for new matches!</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-full items-center justify-center p-4">
      {/* Match Animation */}
      {showMatchAnimation && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <div className="animate-bounce text-center">
            <img
              src="/assets/generated/match-celebration.dim_300x300.png"
              alt="Match!"
              className="mx-auto mb-4 h-48 w-48"
            />
            <h2 className="text-4xl font-bold text-white">It's a Match!</h2>
          </div>
        </div>
      )}

      <div className="w-full max-w-md">
        <Card className="overflow-hidden shadow-2xl">
          {/* Profile Image */}
          <div className="relative aspect-[3/4] overflow-hidden bg-muted">
            {currentProfile.photoIds.length > 0 ? (
              <img
                src={currentProfile.photoIds[0].getDirectURL()}
                alt="Profile"
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full items-center justify-center">
                <img src="/assets/generated/default-avatar.dim_200x200.png" alt="Default avatar" className="h-32 w-32" />
              </div>
            )}
            {/* Gradient Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            {/* Profile Info Overlay */}
            <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
              <h2 className="mb-2 text-3xl font-bold">
                Age {currentProfile.age.toString()}
              </h2>
              <p className="mb-3 line-clamp-3 text-sm">{currentProfile.bio}</p>
              <div className="flex flex-wrap gap-2">
                {currentProfile.interests.slice(0, 5).map((interest, index) => (
                  <Badge key={index} variant="secondary" className="bg-white/20 text-white backdrop-blur-sm">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-center gap-6 p-6">
            <Button
              onClick={handlePass}
              size="lg"
              variant="outline"
              className="h-16 w-16 rounded-full border-2 p-0 hover:border-destructive hover:bg-destructive hover:text-destructive-foreground"
              disabled={likeMutation.isPending}
            >
              <X className="h-8 w-8" />
            </Button>
            <Button
              onClick={handleLike}
              size="lg"
              className="h-16 w-16 rounded-full bg-gradient-to-br from-pink-500 to-pink-600 p-0 hover:from-pink-600 hover:to-pink-700"
              disabled={likeMutation.isPending}
            >
              <Heart className="h-8 w-8 fill-white" />
            </Button>
          </div>
        </Card>

        {/* Counter */}
        <p className="mt-4 text-center text-sm text-muted-foreground">
          {currentIndex + 1} of {profiles.length}
        </p>
      </div>
    </div>
  );
}
