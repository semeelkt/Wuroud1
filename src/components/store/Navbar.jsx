// @ts-nocheck

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, Menu, X, User, LogOut, History } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/AuthContext';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';

const categories = [
  { label: 'Gents', value: 'gents' },
  { label: 'Ladies', value: 'ladies' },
  { label: 'Girls', value: 'girls' },
  { label: 'Boys', value: 'boys' },
];

const ADMIN_EMAIL = 'mrflux3602@gmail.com';

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogin = () => {
    window.location.href = '/login';
  };

  const handleLogout = () => logout(true);

  const isAdmin = user?.email === ADMIN_EMAIL || user?.role === 'admin';

  return (
    <nav className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center gap-2">
            <ShoppingBag className="h-6 w-6 text-accent" />
            <span className="font-display text-xl font-bold text-foreground tracking-tight">Wuroud</span>
          </Link>

          <div className="hidden md:flex items-center gap-8">
            <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">All</Link>
            {categories.map(c => (
              <Link key={c.value} to={`/?category=${c.value}`} className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
                {c.label}
              </Link>
            ))}
          </div>

          <div className="hidden md:flex items-center gap-2">
            {isAdmin && (
              <Link to="/admin" className="text-xs font-medium text-muted-foreground hover:text-foreground border border-border rounded-lg px-3 py-1.5 transition-colors">
                Admin Panel
              </Link>
            )}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="sm" className="gap-2">
                    <User className="h-4 w-4" />
                    <span className="max-w-[100px] truncate">{user.full_name || user.email}</span>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild>
                    <Link to="/my-orders" className="flex items-center gap-2">
                      <History className="h-4 w-4" /> My Orders
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive gap-2">
                    <LogOut className="h-4 w-4" /> Logout
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button size="sm" onClick={handleLogin} className="bg-accent hover:bg-accent/90 text-accent-foreground gap-2">
                <User className="h-4 w-4" /> Login / Sign Up
              </Button>
            )}
          </div>

          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setOpen(!open)}>
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {open && (
          <div className="md:hidden pb-4 space-y-2 border-t border-border pt-3">
            <Link to="/" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-muted-foreground">All</Link>
            {categories.map(c => (
              <Link key={c.value} to={`/?category=${c.value}`} onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-muted-foreground">
                {c.label}
              </Link>
            ))}
            {user ? (
              <>
                <Link to="/my-orders" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-muted-foreground">My Orders</Link>
                {isAdmin && <Link to="/admin" onClick={() => setOpen(false)} className="block py-2 text-sm font-medium text-muted-foreground">Admin Panel</Link>}
                <button onClick={handleLogout} className="block py-2 text-sm font-medium text-destructive">Logout</button>
              </>
            ) : (
              <button onClick={handleLogin} className="block py-2 text-sm font-medium text-accent">Login / Sign Up</button>
            )}
          </div>
        )}
      </div>
    </nav>
  );
}