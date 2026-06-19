import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";

interface ProductCardProps {
  product: Product;
  businessId: string;
}

export function ProductCard({ product, businessId }: ProductCardProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const formatPrice = (priceInPaise: number) => {
    return `₹${(priceInPaise / 100).toLocaleString('en-IN')}`;
  };

  const enquiryMutation = useMutation({
    mutationFn: (enquiryData: any) => apiRequest("POST", "/api/enquiries", enquiryData),
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Your enquiry has been submitted successfully!",
      });
      setIsDialogOpen(false);
      setFormData({
        name: "",
        email: "",
        phone: "",
        message: "",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/enquiries"] });
    },
    onError: async (error: any) => {
      let errorMessage = "Failed to submit enquiry. Please try again.";
      try {
        if (error.message) {
          // Try to parse the error message which might contain JSON
          const match = error.message.match(/\{.*\}/);
          if (match) {
            const errorData = JSON.parse(match[0]);
            errorMessage = errorData.message || errorMessage;
            if (errorData.details && errorData.details.length > 0) {
              errorMessage += `: ${errorData.details[0].message || ""}`;
            }
          } else {
            errorMessage = error.message;
          }
        }
      } catch (e) {
        // If parsing fails, use the original message
        errorMessage = error.message || errorMessage;
      }
      toast({
        title: "Error",
        description: errorMessage,
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email || !formData.phone) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    const enquiryPayload: any = {
      productId: product.id,
      businessId: businessId,
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      status: "pending",
    };
    
    // Only include message if it's not empty
    if (formData.message && formData.message.trim()) {
      enquiryPayload.message = formData.message;
    }
    
    enquiryMutation.mutate(enquiryPayload);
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
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                size="sm" 
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                data-testid={`enquire-product-${product.id}`}
              >
                Enquire
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Enquiry Form</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label htmlFor="name">Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    required
                    placeholder="Your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email *</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                    placeholder="your.email@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    required
                    placeholder="+91 9876543210"
                  />
                </div>
                <div>
                  <Label htmlFor="message">Message</Label>
                  <Textarea
                    id="message"
                    value={formData.message}
                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                    placeholder="Any additional information or questions..."
                    rows={4}
                  />
                </div>
                <div className="flex justify-end space-x-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={enquiryMutation.isPending}
                  >
                    {enquiryMutation.isPending ? "Submitting..." : "Submit Enquiry"}
                  </Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
