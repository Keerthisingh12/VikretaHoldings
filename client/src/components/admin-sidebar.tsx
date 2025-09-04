import { Link, useLocation } from "wouter";
import { Building, BarChart3, Package, ShoppingCart, Settings, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { authService } from "@/lib/auth";

interface AdminSidebarProps {
  onLogout: () => void;
}

export function AdminSidebar({ onLogout }: AdminSidebarProps) {
  const [location] = useLocation();

  const handleLogout = () => {
    authService.logout();
    onLogout();
  };

  return (
    <div className="w-64 bg-card border-r border-border h-screen flex flex-col">
      <div className="p-6">
        <div className="flex items-center space-x-2 mb-8">
          <div className="w-8 h-8 rounded-full gradient-gold flex items-center justify-center">
            <Building className="text-background" size={16} />
          </div>
          <h1 className="text-xl font-bold text-primary">Vikreta Admin</h1>
        </div>
        
        <nav className="space-y-2">
          <Link href="/admin/dashboard">
            <Button 
              variant={location === "/admin/dashboard" ? "default" : "ghost"}
              className="w-full justify-start"
              data-testid="sidebar-dashboard"
            >
              <BarChart3 className="mr-3" size={18} />
              Dashboard
            </Button>
          </Link>
          
          <Link href="/admin/businesses">
            <Button 
              variant={location === "/admin/businesses" ? "default" : "ghost"}
              className="w-full justify-start"
              data-testid="sidebar-businesses"
            >
              <Building className="mr-3" size={18} />
              Businesses
            </Button>
          </Link>
          
          <Link href="/admin/products">
            <Button 
              variant={location === "/admin/products" ? "default" : "ghost"}
              className="w-full justify-start"
              data-testid="sidebar-products"
            >
              <Package className="mr-3" size={18} />
              Products
            </Button>
          </Link>
          
          <Button 
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-primary"
            data-testid="sidebar-orders"
            disabled
          >
            <ShoppingCart className="mr-3" size={18} />
            Orders
          </Button>
          
          <Button 
            variant="ghost"
            className="w-full justify-start text-muted-foreground hover:text-primary"
            data-testid="sidebar-settings"
            disabled
          >
            <Settings className="mr-3" size={18} />
            Settings
          </Button>
        </nav>
      </div>
      
      <div className="mt-auto p-6">
        <Button 
          variant="ghost"
          onClick={handleLogout}
          className="w-full justify-start text-muted-foreground hover:text-destructive"
          data-testid="sidebar-logout"
        >
          <LogOut className="mr-3" size={18} />
          Logout
        </Button>
      </div>
    </div>
  );
}
