import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../utils/api';
import { useAuth } from '../hooks/useAuth';

const swatchMap = {
  tomato: "bg-tomato text-background",
  olive: "bg-olive text-background",
  ink: "bg-ink text-background",
};

const swatches = ['tomato', 'olive', 'ink'];

export default function Followers({ defaultTab }) {
  const { userId } = useParams();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [tab, setTab] = useState(defaultTab || 'followers');
  const [users, setUsers] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [offset, setOffset] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [followStates, setFollowStates] = useState({});

  const limit = 10;

  // Load Profile Name/Meta
  useEffect(() => {
    async function loadProfile() {
      try {
        const data = await apiFetch(`/users/${userId}/profile`);
        setProfile(data);
      } catch (err) {
        console.error('Failed to load profile details:', err);
        setProfile({ username: `user_${userId}` });
      }
    }
    loadProfile();
  }, [userId]);

  // Load Users List
  const fetchUsers = useCallback(async (currentOffset, append = false) => {
    if (currentOffset === 0) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const endpoint = tab === 'followers' 
        ? `/users/${userId}/followers?limit=${limit}&offset=${currentOffset}`
        : `/users/${userId}/following?limit=${limit}&offset=${currentOffset}`;
      
      const data = await apiFetch(endpoint);
      const list = Array.isArray(data) ? data : (data.results || data.users || []);
      
      if (append) {
        setUsers(prev => [...prev, ...list]);
      } else {
        setUsers(list);
      }

      setHasMore(list.length === limit);

      // Populate initial follow states from response if available
      const newFollowStates = {};
      list.forEach(u => {
        newFollowStates[u.user_id || u.id] = u.is_following ?? (tab === 'following');
      });
      setFollowStates(prev => ({ ...prev, ...newFollowStates }));

    } catch (err) {
      console.error(`Failed to load ${tab}:`, err);
      if (!append) {
        setUsers([]);
        setHasMore(false);
      }
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, [tab, userId]);

  // Trigger reload on tab or userId change
  useEffect(() => {
    setOffset(0);
    setUsers([]);
    setHasMore(true);
    fetchUsers(0, false);
  }, [tab, userId, fetchUsers]);

  // Load More click handler
  const handleLoadMore = () => {
    const nextOffset = offset + limit;
    setOffset(nextOffset);
    fetchUsers(nextOffset, true);
  };

  // Follow Action inside list
  const handleFollowToggle = async (targetId) => {
    if (!isAuthenticated) {
      navigate('/signin');
      return;
    }
    try {
      await apiFetch(`/users/${targetId}/follow`, { method: 'POST' });
      setFollowStates(prev => ({
        ...prev,
        [targetId]: !prev[targetId]
      }));
    } catch (err) {
      console.error('Follow action error:', err);
    }
  };

  const username = profile?.username || `user_${userId}`;

  return (
    <div className="mx-auto max-w-2xl px-6 py-16">
      {/* Navigation Header */}
      <div className="mb-8 select-none animate-[fade-in_0.4s_ease-out]">
        <Link 
          to={`/profile/${userId}`} 
          className="eyebrow text-muted-foreground hover:text-foreground transition-colors"
        >
          ← @{username}
        </Link>
        <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-foreground">
          Community
        </h1>
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-6 border-b-2 border-ink select-none">
        <button
          onClick={() => setTab('followers')}
          className={`-mb-0.5 pb-3 text-sm font-semibold uppercase tracking-widest border-b-4 ${
            tab === 'followers' 
              ? "border-tomato text-foreground" 
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Followers
        </button>
        <button
          onClick={() => setTab('following')}
          className={`-mb-0.5 pb-3 text-sm font-semibold uppercase tracking-widest border-b-4 ${
            tab === 'following' 
              ? "border-tomato text-foreground" 
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          Following
        </button>
      </div>

      {/* List Container */}
      {loading && users.length === 0 ? (
        <div className="text-center py-12 animate-pulse text-muted-foreground font-semibold">
          Loading users...
        </div>
      ) : users.length === 0 ? (
        <div className="border-2 border-dashed border-ink/30 py-16 text-center bg-surface shadow-brut select-none">
          <p className="font-display text-lg font-semibold text-foreground">
            {tab === 'followers' ? 'No followers yet.' : 'Not following anyone yet.'}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Activity in the kitchen will show up here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <ul className="space-y-3">
            {users.map((f, i) => {
              const uId = f.user_id || f.id;
              const uName = f.username || `chef_${uId}`;
              const isFollowing = !!followStates[uId];
              const initials = uName.slice(0, 2);
              
              // Assign a deterministic swatch color based on index
              const swatch = swatches[i % swatches.length];

              return (
                <li
                  key={uId}
                  className="brut-card flex items-center gap-4 p-4 shadow-brut-sm hover:shadow-brut transition-all bg-surface"
                >
                  {/* Initials Avatar */}
                  <span
                    className={`grid size-12 shrink-0 place-items-center border-2 border-ink text-sm font-bold uppercase select-none ${swatchMap[swatch]}`}
                  >
                    {initials}
                  </span>

                  {/* Details */}
                  <div className="min-w-0 flex-1">
                    <Link
                      to={`/profile/${uId}`}
                      className="block truncate font-semibold hover:text-tomato text-foreground text-sm md:text-base"
                    >
                      {f.name || uName}
                    </Link>
                    <p className="truncate text-xs text-muted-foreground">
                      @{uName} · {f.bio || "No bio provided."}
                    </p>
                  </div>

                  {/* Follow CTA */}
                  <button
                    onClick={() => handleFollowToggle(uId)}
                    className={`shrink-0 border-2 border-ink px-4 py-2 text-[10px] font-bold uppercase tracking-widest cursor-pointer transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 ${
                      isFollowing
                        ? "bg-background text-foreground"
                        : "bg-ink text-background shadow-[3px_3px_0_0_var(--tomato)]"
                    }`}
                  >
                    {isFollowing ? "Following" : "Follow"}
                  </button>
                </li>
              );
            })}
          </ul>

          {/* Pagination Load More trigger */}
          {hasMore && (
            <div className="pt-4 flex justify-center select-none">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="border-2 border-ink bg-surface px-6 py-3 text-xs font-semibold uppercase tracking-widest text-foreground shadow-brut hover:-translate-x-0.5 hover:-translate-y-0.5 active:translate-x-0 active:translate-y-0 active:shadow-brut-sm transition-transform cursor-pointer disabled:opacity-50"
              >
                {loadingMore ? 'Loading... ⏳' : 'Load more'}
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
