import { useState } from 'react';
import { useCreateOrUpdateProfile, useSaveCallerUserProfile, useGetCallerUserProfile } from '../hooks/useQueries';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, Upload, X, Plus } from 'lucide-react';
import { toast } from 'sonner';
import { ExternalBlob } from '../backend';

export default function ProfileSetup() {
  const { identity } = useInternetIdentity();
  const createOrUpdateMutation = useCreateOrUpdateProfile();
  const saveMutation = useSaveCallerUserProfile();
  const { refetch } = useGetCallerUserProfile();

  const [bio, setBio] = useState('');
  const [age, setAge] = useState('');
  const [interestInput, setInterestInput] = useState('');
  const [interests, setInterests] = useState<string[]>([]);
  const [photos, setPhotos] = useState<ExternalBlob[]>([]);
  const [uploadingPhotos, setUploadingPhotos] = useState(false);

  const handleAddInterest = () => {
    if (interestInput.trim() && interests.length < 10) {
      setInterests([...interests, interestInput.trim()]);
      setInterestInput('');
    }
  };

  const handleRemoveInterest = (index: number) => {
    setInterests(interests.filter((_, i) => i !== index));
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploadingPhotos(true);
    try {
      const newPhotos: ExternalBlob[] = [];
      for (let i = 0; i < Math.min(files.length, 6 - photos.length); i++) {
        const file = files[i];
        const bytes = new Uint8Array(await file.arrayBuffer());
        const blob = ExternalBlob.fromBytes(bytes);
        newPhotos.push(blob);
      }
      setPhotos([...photos, ...newPhotos]);
      toast.success('Photos added successfully');
    } catch (error) {
      toast.error('Failed to upload photos');
      console.error(error);
    } finally {
      setUploadingPhotos(false);
    }
  };

  const handleRemovePhoto = (index: number) => {
    setPhotos(photos.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!bio.trim() || !age || interests.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    if (photos.length === 0) {
      toast.error('Please add at least one photo');
      return;
    }

    const ageNum = parseInt(age);
    if (isNaN(ageNum) || ageNum < 18 || ageNum > 100) {
      toast.error('Please enter a valid age (18-100)');
      return;
    }

    try {
      // First create the profile with basic details
      await createOrUpdateMutation.mutateAsync({
        bio: bio.trim(),
        age: BigInt(ageNum),
        interests,
      });

      // Then update with photos
      if (identity) {
        await saveMutation.mutateAsync({
          id: identity.getPrincipal(),
          bio: bio.trim(),
          age: BigInt(ageNum),
          interests,
          photoIds: photos,
          matches: [],
        });
      }

      toast.success('Profile created successfully!');
      await refetch();
    } catch (error: any) {
      toast.error(error.message || 'Failed to create profile');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-purple-50 to-blue-50 py-8">
      <div className="container mx-auto max-w-2xl px-4">
        <div className="mb-8 text-center">
          <div className="mb-4 flex items-center justify-center gap-2">
            <Heart className="h-8 w-8 fill-pink-500 text-pink-500" />
            <span className="text-2xl font-bold bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent">
              HeartLink
            </span>
          </div>
          <h1 className="text-3xl font-bold">Create Your Profile</h1>
          <p className="mt-2 text-muted-foreground">Let's get to know you better</p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Profile Information</CardTitle>
            <CardDescription>Share a bit about yourself to help others get to know you</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photos */}
              <div className="space-y-2">
                <Label>Photos (Required) *</Label>
                <div className="grid grid-cols-3 gap-4">
                  {photos.map((photo, index) => (
                    <div key={index} className="relative aspect-square overflow-hidden rounded-lg bg-muted">
                      <img src={photo.getDirectURL()} alt={`Photo ${index + 1}`} className="h-full w-full object-cover" />
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        className="absolute right-2 top-2 rounded-full bg-destructive p-1 text-destructive-foreground hover:bg-destructive/90"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                  {photos.length < 6 && (
                    <label className="flex aspect-square cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-muted-foreground/25 bg-muted/50 hover:bg-muted">
                      <Upload className="mb-2 h-8 w-8 text-muted-foreground" />
                      <span className="text-sm text-muted-foreground">Add Photo</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handlePhotoUpload}
                        className="hidden"
                        disabled={uploadingPhotos}
                      />
                    </label>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Add up to 6 photos. First photo will be your main profile picture.</p>
              </div>

              {/* Age */}
              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  type="number"
                  min="18"
                  max="100"
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  placeholder="Enter your age"
                  required
                />
              </div>

              {/* Bio */}
              <div className="space-y-2">
                <Label htmlFor="bio">Bio *</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  required
                />
              </div>

              {/* Interests */}
              <div className="space-y-2">
                <Label htmlFor="interests">Interests *</Label>
                <div className="flex gap-2">
                  <Input
                    id="interests"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyPress={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddInterest();
                      }
                    }}
                    placeholder="Add an interest..."
                  />
                  <Button type="button" onClick={handleAddInterest} variant="outline" size="icon">
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {interests.map((interest, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {interest}
                      <button type="button" onClick={() => handleRemoveInterest(index)} className="ml-1">
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                disabled={createOrUpdateMutation.isPending || saveMutation.isPending || uploadingPhotos}
              >
                {createOrUpdateMutation.isPending || saveMutation.isPending ? 'Creating Profile...' : 'Create Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
