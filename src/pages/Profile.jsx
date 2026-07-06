import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Settings, Camera, Pencil } from 'lucide-react';
import { apiFetch } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import FavoriteCard from '../components/FavoriteCard';

export default function Profile() {
  const { userId } = useParams();
  const { currentUser, isAuthenticated, updateCurrentUser } = useAuth();
  const navigate = useNavigate();

  const [profile, setProfile] = useState(null);
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [recipesLoading, setRecipesLoading] = useState(true);
  const [tab, setTab] = useState('my');
  const [followLoading, setFollowLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editBio, setEditBio] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  // Saved recipes state
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [savedLoading, setSavedLoading] = useState(false);
  const [savedLoaded, setSavedLoaded] = useState(false);

  // File upload refs — Discord-style direct-on-image editing
  const bannerInputRef = useRef(null);
  const avatarInputRef = useRef(null);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const isSelf = isAuthenticated && currentUser && String(userId) === String(currentUser.id);

  // Fetch Profile Info
  useEffect(() => {
    async function loadProfile() {
      setLoading(true);
      try {
        const data = await apiFetch(`/users/${userId}/profile`);
        setProfile(data);
      } catch (err) {
        console.error('Failed to load profile:', err);
        setProfile({
          username: `chef_${userId}`,
          bio: '',
          profile_picture_url: null,
          banner_url: null,
          recipe_count: 0,
          follower_count: 0,
          following_count: 0,
          is_following: false,
        });
      } finally {
        setLoading(false);
      }
    }
    loadProfile();
    setSavedLoaded(false);
    setSavedRecipes([]);
    setTab('my');
  }, [userId, isAuthenticated]);

  // Fetch User Recipes
  useEffect(() => {
    async function loadRecipes() {
      setRecipesLoading(true);
      try {
        const data = await apiFetch(`/recipes?submitted_by=${userId}`);
        const recipeList = Array.isArray(data) ? data : (data.results || data.recipes || []);
        setRecipes(recipeList);
      } catch (err) {
        console.error('Failed to load user recipes:', err);
        setRecipes([]);
      } finally {
        setRecipesLoading(false);
      }
    }
    loadRecipes();
  }, [userId]);

  // Fetch Saved Recipes
  useEffect(() => {
    if (tab !== 'saved' || savedLoaded) return;
    async function loadSaved() {
      setSavedLoading(true);
      try {
        const data = await apiFetch(`/users/${userId}/saved-recipes?limit=50`);
        const list = Array.isArray(data) ? data : (data.results || data.recipes || []);
        setSavedRecipes(list);
      } catch (err) {
        console.error('Failed to load saved recipes:', err);
        setSavedRecipes([]);
      } finally {
        setSavedLoading(false);
        setSavedLoaded(true);
      }
    }
    loadSaved();
  }, [tab, savedLoaded, userId]);

  // Follow Action
  const handleFollow = async () => {
    if (!isAuthenticated) { navigate('/signin'); return; }
    
    // Backup previous state
    const wasFollowing = profile.is_following;
    const prevFollowerCount = profile.follower_count;

    // Optimistically update state immediately
    setProfile(prev => ({
      ...prev,
      is_following: !wasFollowing,
      follower_count: wasFollowing ? Math.max(0, prevFollowerCount - 1) : prevFollowerCount + 1,
    }));

    try {
      await apiFetch(`/users/${userId}/follow`, { method: 'POST' });
    } catch (err) {
      console.error('Follow error:', err);
      // Revert to backup state on failure
      setProfile(prev => ({
        ...prev,
        is_following: wasFollowing,
        follower_count: prevFollowerCount,
      }));
      alert(`Follow action failed: ${err.message || 'Action rejected by server'}`);
    }
  };

  // ── Discord-style direct-on-image upload handlers ──
  const handleBannerUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingBanner(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiFetch('/users/me/banner', { method: 'POST', body: formData });
      if (res.banner_url) {
        setProfile(prev => ({ ...prev, banner_url: res.banner_url }));
      }
    } catch (err) {
      console.error('Banner upload failed:', err);
    } finally {
      setUploadingBanner(false);
      if (bannerInputRef.current) bannerInputRef.current.value = '';
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingAvatar(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await apiFetch('/users/me/profile-picture', { method: 'POST', body: formData });
      if (res.profile_picture_url) {
        setProfile(prev => ({ ...prev, profile_picture_url: res.profile_picture_url }));
        if (updateCurrentUser) {
          updateCurrentUser({ profile_picture_url: res.profile_picture_url });
        }
      }
    } catch (err) {
      console.error('Avatar upload failed:', err);
    } finally {
      setUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = '';
    }
  };

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="font-heading font-black text-xl uppercase tracking-widest animate-pulse border-2 border-ink p-4 bg-surface shadow-brut">
          Loading Profile...
        </div>
      </div>
    );
  }

  const adaptRecipe = (r) => ({
    idMeal: r.recipe_id || r.id || r.idMeal,
    strMeal: r.name || r.strMeal,
    strMealThumb: r.image_url || r.strMealThumb || 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?w=800',
    strArea: r.cuisine || r.strArea,
    strCategory: r.category || r.strCategory,
  });

  const username = profile.username || `user_${userId}`;
  const initials = username.slice(0, 2).toUpperCase();

  return (
    <div>
      {/* Hidden file inputs for banner + avatar */}
      <input ref={bannerInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleBannerUpload} />
      <input ref={avatarInputRef} type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={handleAvatarUpload} />

      {/* ── Banner ── */}
      <section className="border-b-2 border-ink">
        <div className="relative group/banner">
          {profile.banner_url ? (
            <img
              src={profile.banner_url}
              alt="Profile banner"
              className="h-48 w-full border-b-2 border-ink object-cover md:h-64"
            />
          ) : (
            <div className="h-48 w-full border-b-2 border-ink bg-gradient-to-br from-tomato/20 via-tomato/5 to-background flex items-center justify-center font-display text-xl font-bold tracking-widest text-tomato/20 select-none md:h-64">
              KITCHEN BANNER
            </div>
          )}
          {/* Discord-style pencil overlay on banner — only for owner */}
          {isSelf && (
            <button
              type="button"
              onClick={() => bannerInputRef.current?.click()}
              disabled={uploadingBanner}
              className="absolute top-3 right-3 flex items-center gap-1.5 border-2 border-ink bg-background/80 backdrop-blur-sm px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest opacity-0 group-hover/banner:opacity-100 transition-opacity cursor-pointer hover:bg-background shadow-brut"
              title="Change banner"
            >
              {uploadingBanner ? (
                <span className="animate-pulse">Uploading...</span>
              ) : (
                <>
                  <Pencil className="size-3" />
                  Edit Banner
                </>
              )}
            </button>
          )}
        </div>

        {/* Identity Details */}
        <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col gap-6 pb-8 pt-6 md:flex-row md:items-end md:justify-between">
            <div className="flex flex-col gap-5 md:flex-row md:items-end">
              {/* ── Avatar with Discord-style edit overlay ── */}
              <div className="-mt-20 grid size-32 place-items-center border-2 border-ink bg-tomato text-background shadow-[4px_4px_0_0_var(--ink)] md:-mt-24 md:size-36 overflow-hidden select-none relative group/avatar">
                {profile.profile_picture_url ? (
                  <img src={profile.profile_picture_url} alt={username} className="w-full h-full object-cover" />
                ) : (
                  <span className="font-display text-4xl font-bold uppercase">{initials}</span>
                )}
                {/* Edit overlay — always available for owner, not gated by isEditing */}
                {isSelf && (
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    disabled={uploadingAvatar}
                    className="absolute inset-0 flex flex-col items-center justify-center bg-ink/50 opacity-0 group-hover/avatar:opacity-100 transition-opacity cursor-pointer"
                    title="Change profile picture"
                  >
                    {uploadingAvatar ? (
                      <span className="text-background text-[10px] font-semibold animate-pulse">Uploading...</span>
                    ) : (
                      <>
                        <Camera className="size-6 text-background" />
                        <span className="text-background text-[10px] font-semibold mt-1 uppercase tracking-wider">Change</span>
                      </>
                    )}
                  </button>
                )}
              </div>

              <div>
                <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">
                  {profile.name || username}
                </h1>
                <p className="text-sm text-muted-foreground">@{username}</p>
                <p className="mt-3 max-w-lg text-sm text-foreground">
                  {profile.bio || "No biography provided yet."}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-3">
              {isSelf ? (
                <button
                  onClick={() => { setEditBio(profile.bio || ''); setIsEditing(true); }}
                  className="inline-flex items-center gap-2 border-2 border-ink bg-surface px-4 py-2.5 text-xs font-semibold uppercase tracking-widest text-foreground cursor-pointer hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 transition-transform"
                >
                  <Settings className="size-4" /> Edit Profile
                </button>
              ) : (
                <button
                  onClick={handleFollow}
                  disabled={followLoading}
                  className={`border-2 border-ink px-5 py-2.5 text-xs font-semibold uppercase tracking-widest transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 cursor-pointer ${
                    profile.is_following
                      ? "bg-background text-foreground"
                      : "bg-ink text-background shadow-[3px_3px_0_0_var(--tomato)]"
                  }`}
                >
                  {profile.is_following ? "Following" : "Follow"}
                </button>
              )}
            </div>
          </div>

          {/* ── Edit Bio Panel (no separate upload button — handled by direct-on-image) ── */}
          {isEditing && (
            <div className="border-2 border-ink bg-surface p-5 shadow-brut mb-6">
              <label className="eyebrow mb-2 block text-muted-foreground">Bio</label>
              <textarea
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                rows={3}
                className="w-full border-2 border-ink bg-background p-3 text-sm focus:outline-none"
                placeholder="Tell people about yourself..."
              />
              <p className="mt-2 text-[10px] text-muted-foreground">
                Tip: Hover over your banner or avatar to change them directly.
              </p>
              <div className="mt-3 flex gap-3">
                <button
                  disabled={savingProfile}
                  onClick={async () => {
                    setSavingProfile(true);
                    try {
                      await apiFetch('/users/me/profile', {
                        method: 'PATCH',
                        body: JSON.stringify({ bio: editBio }),
                      });
                      setProfile(prev => ({ ...prev, bio: editBio }));
                      setIsEditing(false);
                    } catch (err) {
                      console.error('Failed to update profile:', err);
                    } finally {
                      setSavingProfile(false);
                    }
                  }}
                  className="border-2 border-ink bg-ink text-background px-4 py-2 text-xs font-semibold uppercase tracking-widest shadow-[3px_3px_0_0_var(--tomato)] cursor-pointer"
                >
                  {savingProfile ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => setIsEditing(false)}
                  className="border-2 border-ink bg-background px-4 py-2 text-xs font-semibold uppercase tracking-widest cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}

          {/* Stats Bar */}
          <div className="grid grid-cols-3 gap-0 border-t-2 border-ink select-none">
            <div className="py-5 text-center">
              <p className="font-display text-2xl font-semibold text-foreground">{recipes.length || profile.recipe_count}</p>
              <p className="eyebrow mt-1 text-muted-foreground">Recipes</p>
            </div>
            <Link to={`/profile/${userId}/followers`} className="py-5 text-center border-l-2 border-ink hover:bg-surface-muted transition-colors">
              <p className="font-display text-2xl font-semibold text-foreground">{profile.follower_count}</p>
              <p className="eyebrow mt-1 text-muted-foreground">Followers</p>
            </Link>
            <Link to={`/profile/${userId}/followers`} className="py-5 text-center border-l-2 border-ink hover:bg-surface-muted transition-colors">
              <p className="font-display text-2xl font-semibold text-foreground">{profile.following_count}</p>
              <p className="eyebrow mt-1 text-muted-foreground">Following</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Tabs & Recipe Grid */}
      <section className="mx-auto max-w-7xl px-6 py-10">
        <div className="mb-8 flex gap-8 border-b-2 border-ink select-none">
          <button
            onClick={() => setTab('my')}
            className={`-mb-0.5 pb-3 font-display text-sm font-semibold uppercase tracking-widest border-b-4 cursor-pointer ${
              tab === 'my' ? "border-tomato text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            My recipes
          </button>
          <button
            onClick={() => setTab('saved')}
            className={`-mb-0.5 pb-3 font-display text-sm font-semibold uppercase tracking-widest border-b-4 cursor-pointer ${
              tab === 'saved' ? "border-tomato text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            Saved
          </button>
        </div>

        {tab === 'my' ? (
          recipesLoading ? (
            <div className="text-center py-12 animate-pulse text-muted-foreground font-semibold">Loading recipes...</div>
          ) : recipes.length === 0 ? (
            <div className="border-2 border-dashed border-ink/30 py-16 text-center bg-surface shadow-brut select-none">
              <p className="font-display text-lg font-semibold text-foreground">No recipes shared yet.</p>
              <p className="mt-1 text-xs text-muted-foreground">Kitchen creations will show up here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {recipes.map((r) => (
                <FavoriteCard key={r.recipe_id || r.id || r.idMeal} recipe={adaptRecipe(r)} onView={() => navigate(`/recipe/${adaptRecipe(r).idMeal}`)} />
              ))}
            </div>
          )
        ) : (
          savedLoading ? (
            <div className="text-center py-12 animate-pulse text-muted-foreground font-semibold">Loading saved recipes...</div>
          ) : savedRecipes.length === 0 ? (
            <div className="border-2 border-dashed border-ink/30 py-16 text-center bg-surface shadow-brut select-none">
              <p className="font-display text-lg font-semibold text-foreground">No saved recipes yet.</p>
              <p className="mt-1 text-xs text-muted-foreground">Recipes you save will show up here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {savedRecipes.map((r) => (
                <FavoriteCard key={r.id || r.recipe_id} recipe={adaptRecipe(r)} onView={(adapted) => navigate(`/recipe/${adapted.idMeal}`)} />
              ))}
            </div>
          )
        )}
      </section>
    </div>
  );
}
