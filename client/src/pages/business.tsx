import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { ProductCard } from "@/components/product-card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Phone, Mail, Clock, MapPin } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import type { Business, Product } from "@shared/schema";

export default function BusinessPage() {
  const { slug } = useParams();
  const [activeFilter, setActiveFilter] = useState("all");

  const { data: business, isLoading: businessLoading } = useQuery<Business>({
    queryKey: ["/api/businesses", slug],
  });

  const { data: products = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/businesses", business?.id, "products"],
    enabled: !!business?.id,
  });

  if (businessLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!business) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Business Not Found</h1>
          <Link href="/">
            <Button>Return Home</Button>
          </Link>
        </div>
      </div>
    );
  }

  const categories = ["all", ...Array.from(new Set(products.map(p => p.category)))];
  const filteredProducts = activeFilter === "all" 
    ? products 
    : products.filter(p => p.category === activeFilter);

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Business Header */}
      <header className="bg-card border-b border-border">
        <div className="container mx-auto px-4 py-4">
          <Link href="/">
            <Button variant="ghost" className="text-muted-foreground hover:text-primary" data-testid="back-to-home">
              <ArrowLeft className="mr-2" size={16} />
              Back to Home
            </Button>
          </Link>
        </div>
      </header>

      {/* Business Hero */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="flex items-center mb-4">
                <i className={`${business.icon} text-primary text-3xl mr-4`}></i>
                <h2 className="text-4xl font-bold" data-testid="business-name">{business.name}</h2>
              </div>
              <p className="text-xl text-muted-foreground mb-6" data-testid="business-description">
                {business.description}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
                <div className="flex items-center">
                  <MapPin className="text-primary mr-3" size={20} />
                  <span data-testid="business-address">{business.address}</span>
                </div>
                <div className="flex items-center">
                  <Phone className="text-primary mr-3" size={20} />
                  <span data-testid="business-phone">{business.phone}</span>
                </div>
                <div className="flex items-center">
                  <Mail className="text-primary mr-3" size={20} />
                  <span data-testid="business-email">{business.email}</span>
                </div>
                <div className="flex items-center">
                  <Clock className="text-primary mr-3" size={20} />
                  <span>9:00 AM - 7:00 PM</span>
                </div>
              </div>
              <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="contact-business">
                <Phone className="mr-2" size={16} />
                Contact Us
              </Button>
            </div>
            <div className="lg:pl-8">
              <img 
                src={business.imageUrl || "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&h=600"} 
                alt={business.name}
                className="rounded-xl shadow-2xl w-full"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Product Catalogue */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h3 className="text-3xl font-bold mb-4" data-testid="products-title">Our Products</h3>
            <p className="text-muted-foreground max-w-2xl mx-auto">Explore our extensive collection of premium products</p>
          </div>

          {/* Product Categories Filter */}
          <div className="flex flex-wrap justify-center gap-4 mb-12">
            {categories.map((category) => (
              <Button
                key={category}
                variant={activeFilter === category ? "default" : "outline"}
                onClick={() => setActiveFilter(category)}
                className={activeFilter === category 
                  ? "bg-primary text-primary-foreground" 
                  : "bg-muted text-muted-foreground hover:bg-primary hover:text-primary-foreground"
                }
                data-testid={`filter-${category}`}
              >
                {category === "all" ? "All Products" : category.charAt(0).toUpperCase() + category.slice(1)}
              </Button>
            ))}
          </div>

          {/* Products Grid */}
          {productsLoading ? (
            <div className="flex justify-center">
              <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Google Maps Section */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div>
              <h3 className="text-3xl font-bold mb-6">Visit Our Store</h3>
              <p className="text-muted-foreground mb-6">
                Come and explore our extensive collection at our showroom. Our experienced team will help you find the perfect products for your needs.
              </p>
              <div className="space-y-4">
                <div className="flex items-start">
                  <MapPin className="text-primary mr-3 mt-1" size={20} />
                  <div>
                    <h4 className="font-semibold mb-1">Address</h4>
                    <p className="text-muted-foreground" data-testid="full-address">{business.fullAddress}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Phone className="text-primary mr-3" size={20} />
                  <div>
                    <h4 className="font-semibold mb-1">Phone</h4>
                    <p className="text-muted-foreground">{business.phone}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Clock className="text-primary mr-3" size={20} />
                  <div>
                    <h4 className="font-semibold mb-1">Hours</h4>
                    <p className="text-muted-foreground">Monday - Saturday: 9:00 AM - 7:00 PM</p>
                  </div>
                </div>
              </div>
            </div>
            <div>
              <div className="bg-muted rounded-xl h-96 flex items-center justify-center" data-testid="maps-placeholder">
                <div className="text-center text-muted-foreground">
                  <MapPin size={64} className="mx-auto mb-4" />
                  <p className="text-lg">Google Maps Integration</p>
                  <p className="text-sm">Interactive map will be loaded here</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
