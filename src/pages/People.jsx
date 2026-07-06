import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Search, Users } from 'lucide-react';
import { apiFetch } from '../utils/api';

export default function People() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const debounceRef = useRef(null);

  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }

    // Debounce 350ms
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await apiFetch(`/users/search?q=${encodeURIComponent(query.trim())}&limit=20`, {
          requiresAuth: false,
        });
        setResults(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error('User search failed:', err);
        setResults([]);
      } finally {
        setLoading(false);
        setSearched(true);
      }
    }, 350);

    return () => clearTimeout(debounceRef.current);
  }, [query]);

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      {/* Page Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Users className="size-7 text-tomato" />
          <h1 className="font-display text-3xl font-semibold tracking-tight">Find People</h1>
        </div>
        <p className="text-sm text-muted-foreground">Discover chefs and home cooks in the community.</p>
      </div>

      {/* Search Input */}
      <div className="relative mb-8">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 size-4 text-muted-foreground pointer-events-none" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by username or bio..."
          className="w-full border-2 border-ink bg-surface pl-10 pr-4 py-3 text-sm font-medium focus:outline-none shadow-brut placeholder:text-muted-foreground"
          autoFocus
        />
      </div>

      {/* Loading */}
      {loading && (
        <div className="text-center py-12 animate-pulse text-muted-foreground font-semibold">
          Searching...
        </div>
      )}

      {/* Results */}
      {!loading && searched && results.length === 0 && (
        <div className="border-2 border-dashed border-ink/30 py-16 text-center bg-surface shadow-brut select-none">
          <p className="font-display text-lg font-semibold text-foreground">No users found.</p>
          <p className="mt-1 text-xs text-muted-foreground">Try a different search term.</p>
        </div>
      )}

      {!loading && results.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((user) => {
            const initials = (user.username || '??').slice(0, 2).toUpperCase();
            return (
              <Link
                key={user.id}
                to={`/profile/${user.id}`}
                className="border-2 border-ink bg-surface p-4 shadow-brut hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[5px_5px_0_0_var(--ink)] transition-all group"
              >
                <div className="flex items-center gap-3">
                  <div className="grid size-12 place-items-center border-2 border-ink bg-tomato text-background overflow-hidden flex-shrink-0">
                    {user.profile_picture_url ? (
                      <img
                        src={user.profile_picture_url}
                        alt={user.username}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="font-display text-sm font-bold">{initials}</span>
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-semibold text-sm truncate group-hover:text-tomato transition-colors">
                      @{user.username}
                    </p>
                    <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                      {user.bio || 'No bio yet.'}
                    </p>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* Empty state before searching */}
      {!loading && !searched && (
        <div className="border-2 border-dashed border-ink/20 py-20 text-center select-none">
          <Users className="mx-auto size-12 text-muted-foreground/30 mb-3" />
          <p className="font-display text-lg font-semibold text-muted-foreground/50">
            Start typing to find people
          </p>
        </div>
      )}
    </div>
  );
}
