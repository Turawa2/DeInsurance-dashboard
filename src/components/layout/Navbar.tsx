import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Shield, LayoutDashboard, Layers, FileText, Coins, Vote, Wallet, Menu, X, Zap } from "lucide-react";
import { useState } from "react";
import type { WalletState } from "@/types/deinsure";

const navLinks = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/pools", label: "Pools", icon: Layers },
  { to: "/claims", label: "Claims", icon: FileText },
  { to: "/staking", label: "Staking", icon: Coins },
  { to: "/governance", label: "Governance", icon: Vote },
];

interface NavbarProps {
  wallet: WalletState;
  isConnecting: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
}

export function Navbar({ wallet, isConnecting, onConnect, onDisconnect }: NavbarProps) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass-strong border-b border-border/50">
      <div className="container flex h-16 items-center justify-between">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2.5">
          <div className="rounded-lg bg-primary/20 p-1.5 glow-purple">
            <Shield className="h-5 w-5 text-primary" />
          </div>
          <span className="font-heading text-xl font-bold text-gradient">DeInsure</span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Right side */}
        <div className="flex items-center gap-3">
          {/* Network badge */}
          {wallet.connected && (
            <div className="hidden sm:flex items-center gap-1.5 rounded-full border border-success/30 bg-success/10 px-3 py-1">
              <Zap className="h-3 w-3 text-success" />
              <span className="text-xs font-medium text-success">{wallet.network}</span>
            </div>
          )}

          {/* Wallet button */}
          {wallet.connected ? (
            <Button variant="outline" size="sm" className="border-primary/30 bg-primary/10 font-mono text-sm" onClick={onDisconnect}>
              <Wallet className="mr-2 h-4 w-4" />
              {`${wallet.address.slice(0, 7)}...${wallet.address.slice(-5)}`}
              <span className="ml-2 text-muted-foreground">{wallet.balance} ETH</span>
            </Button>
          ) : (
            <Button onClick={onConnect} disabled={isConnecting} className="bg-primary hover:bg-primary/90 glow-purple">
              <Wallet className="mr-2 h-4 w-4" />
              {isConnecting ? "Connecting..." : "Connect Wallet"}
            </Button>
          )}

          {/* Mobile menu toggle */}
          <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {/* Mobile nav */}
      {mobileOpen && (
        <nav className="md:hidden border-t border-border/50 bg-card/95 backdrop-blur-xl p-4 space-y-1">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const active = location.pathname === link.to;
            return (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                  active ? "bg-primary/15 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
