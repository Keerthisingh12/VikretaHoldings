import { Button } from "@/components/ui/button";
import { MapPin } from "lucide-react";
import { Link } from "wouter";
import type { Business } from "@shared/schema";

interface BusinessCardProps {
  business: Business;
}

export function BusinessCard({ business }: BusinessCardProps) {
  return (
    <div className="group bg-card rounded-xl overflow-hidden hover:shadow-2xl transition-all duration-300 border border-border hover:border-primary/50">
      <div className="aspect-[4/3] overflow-hidden">
        <img 
          src={business.imageUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&h=600"} 
          alt={business.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>
      <div className="p-6">
        <div className="flex items-center mb-3">
          <i className={`${business.icon} text-primary text-xl mr-3`}></i>
          <h4 className="text-2xl font-bold" data-testid={`business-name-${business.slug}`}>{business.name}</h4>
        </div>
        <p className="text-muted-foreground mb-4" data-testid={`business-description-${business.slug}`}>
          {business.description}
        </p>
        <div className="flex items-center text-sm text-muted-foreground mb-4">
          <MapPin className="mr-2" size={16} />
          <span data-testid={`business-address-${business.slug}`}>{business.address}</span>
        </div>
        <Link href={`/business/${business.slug}`}>
          <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90" data-testid={`view-business-${business.slug}`}>
            View Catalogue
          </Button>
        </Link>
      </div>
    </div>
  );
}
