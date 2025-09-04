import { Button } from "@/components/ui/button";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const formatPrice = (priceInPaise: number) => {
    return `₹${(priceInPaise / 100).toLocaleString('en-IN')}`;
  };

  return (
    <div className="bg-card rounded-lg overflow-hidden hover:shadow-xl transition-shadow border border-border" data-category={product.category}>
      <div className="aspect-square overflow-hidden">
        <img 
          src={product.imageUrl || "https://images.unsplash.com/photo-1586706811890-81ad4509abf7?auto=format&fit=crop&w=600&h=600"} 
          alt={product.name}
          className="w-full h-full object-cover hover:scale-105 transition-transform"
        />
      </div>
      <div className="p-4">
        <h4 className="font-semibold mb-2" data-testid={`product-name-${product.id}`}>{product.name}</h4>
        <p className="text-sm text-muted-foreground mb-3" data-testid={`product-description-${product.id}`}>
          {product.description}
        </p>
        <div className="flex items-center justify-between">
          <span className="text-lg font-bold text-primary" data-testid={`product-price-${product.id}`}>
            {formatPrice(product.price)}
          </span>
          <Button 
            size="sm" 
            className="bg-primary text-primary-foreground hover:bg-primary/90"
            data-testid={`enquire-product-${product.id}`}
          >
            Enquire
          </Button>
        </div>
      </div>
    </div>
  );
}
