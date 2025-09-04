import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Building } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Business } from "@shared/schema";

export function Header() {
  const [location] = useLocation();
  
  const { data: businesses = [] } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });

  const NavLinks = ({ onNavigate }: { onNavigate?: () => void }) => (
    <>
      <Link href="/" onClick={onNavigate}>
        <Button 
          variant={location === "/" ? "default" : "ghost"} 
          className="text-foreground hover:text-primary"
          data-testid="nav-home"
        >
          Home
        </Button>
      </Link>
      {businesses.map((business) => (
        <Link key={business.id} href={`/business/${business.slug}`} onClick={onNavigate}>
          <Button 
            variant={location === `/business/${business.slug}` ? "default" : "ghost"}
            className="text-muted-foreground hover:text-primary"
            data-testid={`nav-business-${business.slug}`}
          >
            {business.name}
          </Button>
        </Link>
      ))}
      <Link href="/admin" onClick={onNavigate}>
        <Button 
          variant="outline" 
          className="bg-primary text-primary-foreground hover:bg-primary/90"
          data-testid="nav-admin"
        >
          <i className="fas fa-user-shield mr-2"></i>
          Admin
        </Button>
      </Link>
    </>
  );

  return (
    <header className="sticky top-0 z-50 bg-card/95 backdrop-blur-sm border-b border-border">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          <Link href="/">
            <div className="flex items-center space-x-2" data-testid="logo">
              <div className="w-10 h-10 rounded-full gradient-gold flex items-center justify-center">
                <Building className="text-background" size={20} />
              </div>
              <h1 className="text-2xl font-bold text-primary">Vikreta</h1>
            </div>
          </Link>
          
          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            <NavLinks />
          </div>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" data-testid="mobile-menu-trigger">
                  <Menu className="h-6 w-6" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-80">
                <div className="flex flex-col space-y-4 mt-8">
                  <NavLinks onNavigate={() => {}} />
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </div>
    </header>
  );
}
