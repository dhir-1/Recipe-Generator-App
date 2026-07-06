import React, { useState, useEffect, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

/**
 * Header component styled to match Ambrosia's sticky header layout.
 * Displays brand logo, main navigation routes, and current authentication status.
 * @param {Object} props
 * @param {Object} props
 */

export default function Header() {
  const { currentUser, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  const handleLogout = () => {
    logout();
    navigate('/signin');
  };

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-background/85 backdrop-blur-md select-none">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-6">
        {/* Brand Logo Link */}
        <Link to="/" className="flex items-center gap-2">
          <span className="grid size-7 place-items-center border-2 border-ink bg-tomato text-[10px] font-black text-background">
            AM
          </span>
          <span className="font-display text-lg font-semibold tracking-tight text-foreground">
            Ambrosia
          </span>
        </Link>

        {/* Center Nav Links */}
        <nav className="flex items-center gap-7 text-sm font-medium">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `transition-colors hover:text-tomato ${
                isActive ? 'text-tomato font-bold' : 'text-foreground'
              }`
            }
          >
            Feed
          </NavLink>
          {isAuthenticated && currentUser && (
            <NavLink
              to="/plan"
              className={({ isActive }) =>
                `transition-colors hover:text-tomato ${
                  isActive ? 'text-tomato font-bold' : 'text-foreground'
                }`
              }
            >
              Plan My Week
            </NavLink>
          )}
          <NavLink
            to="/people"
            className={({ isActive }) =>
              `transition-colors hover:text-tomato ${
                isActive ? 'text-tomato font-bold' : 'text-foreground'
              }`
            }
          >
            People
          </NavLink>
        </nav>

        {/* Right Auth / Dropdown Area */}
        <div className="flex items-center gap-3">
          {isAuthenticated && currentUser ? (
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-2 border-2 border-ink bg-background p-1.5 hover:shadow-[3px_3px_0_0_var(--ink)] cursor-pointer transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5 focus:outline-none"
              >
                {currentUser.profile_picture_url ? (
                  <img
                    src={currentUser.profile_picture_url}
                    alt={currentUser.username}
                    className="size-7 rounded-none border border-ink object-cover"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      const fallback = e.target.parentElement.querySelector('.avatar-fallback');
                      if (fallback) fallback.style.display = 'flex';
                    }}
                  />
                ) : null}
                {!currentUser.profile_picture_url ? (
                  <div className="size-7 border border-ink bg-tomato text-background flex items-center justify-center font-display text-[10px] font-bold uppercase select-none">
                    {(currentUser.username || '??').slice(0, 2).toUpperCase()}
                  </div>
                ) : (
                  <div style={{ display: 'none' }} className="avatar-fallback size-7 border border-ink bg-tomato text-background flex items-center justify-center font-display text-[10px] font-bold uppercase select-none">
                    {(currentUser.username || '??').slice(0, 2).toUpperCase()}
                  </div>
                )}
                <span className="text-xs font-semibold uppercase tracking-wider pr-1 hidden sm:inline ml-2">
                  @{currentUser.username}
                </span>
              </button>

              {dropdownOpen && (
                <div className="absolute right-0 top-12 w-48 border-2 border-ink bg-surface shadow-brut select-none animate-[fade-in_0.2s_ease-out] z-50 text-foreground">
                  <div className="border-b border-ink/15 p-3">
                    <p className="text-[10px] font-bold text-muted-foreground uppercase tracking-wider">Signed in as</p>
                    <p className="font-display font-semibold text-sm truncate">@{currentUser.username}</p>
                  </div>
                  <div className="p-1 flex flex-col">
                    <Link
                      to={`/profile/${currentUser.id}`}
                      onClick={() => setDropdownOpen(false)}
                      className="text-left w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-surface-muted transition-colors"
                    >
                      My Profile
                    </Link>
                    <Link
                      to="/submit"
                      onClick={() => setDropdownOpen(false)}
                      className="text-left w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-surface-muted transition-colors"
                    >
                      Publish Recipe
                    </Link>
                    <Link
                      to="/settings"
                      onClick={() => setDropdownOpen(false)}
                      className="text-left w-full px-3 py-2 text-xs font-semibold uppercase tracking-wider hover:bg-surface-muted transition-colors"
                    >
                      Settings
                    </Link>
                  </div>
                  <div className="border-t border-ink/15 p-1">
                    <button
                      onClick={() => {
                        setDropdownOpen(false);
                        handleLogout();
                      }}
                      className="text-left w-full px-3 py-2 text-xs font-bold uppercase tracking-wider text-tomato hover:bg-surface-muted transition-colors cursor-pointer"
                    >
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Link
              to="/signin"
              className="border-2 border-ink bg-ink px-3 py-2 text-xs font-semibold uppercase tracking-widest text-background shadow-[3px_3px_0_0_var(--tomato)] transition-transform hover:-translate-x-0.5 hover:-translate-y-0.5"
            >
              Sign in
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
