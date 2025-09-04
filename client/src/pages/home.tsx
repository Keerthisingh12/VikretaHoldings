import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { BusinessCard } from "@/components/business-card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import type { Business } from "@shared/schema";

export default function Home() {
  const { data: businesses = [], isLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });

  const scrollToBusinesses = () => {
    document.getElementById("businesses")?.scrollIntoView({ behavior: "smooth" });
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Header />
      
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 z-0">
          <img 
            src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080" 
            alt="Modern office building" 
            className="w-full h-full object-cover opacity-20"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/80 to-transparent"></div>
        </div>
        
        <div className="relative z-10 container mx-auto px-4 py-24 md:py-32">
          <div className="max-w-4xl">
            <h2 className="text-5xl md:text-7xl font-bold mb-6 leading-tight" data-testid="hero-title">
              Empowering <span className="text-primary">MSME</span> Excellence
            </h2>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed" data-testid="hero-description">
              Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Button 
                onClick={scrollToBusinesses}
                className="bg-primary text-primary-foreground px-8 py-4 rounded-lg hover:bg-primary/90 text-lg"
                data-testid="explore-businesses-btn"
              >
                Explore Our Businesses
              </Button>
              <Button 
                variant="outline"
                className="border-border text-foreground px-8 py-4 rounded-lg hover:bg-muted/50 text-lg"
                data-testid="learn-more-btn"
              >
                Learn More
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-years">15+</div>
              <div className="text-muted-foreground">Years of Excellence</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-businesses">{businesses.length}</div>
              <div className="text-muted-foreground">Business Verticals</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-clients">500+</div>
              <div className="text-muted-foreground">Happy Clients</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-primary mb-2" data-testid="stat-revenue">₹50L+</div>
              <div className="text-muted-foreground">Annual Revenue</div>
            </div>
          </div>
        </div>
      </section>

      {/* Businesses Section */}
      <section className="py-20" id="businesses">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-4xl md:text-5xl font-bold mb-6" data-testid="businesses-title">Our Business Portfolio</h3>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto" data-testid="businesses-description">
              Discover our diverse range of businesses serving customers across Madhya Pradesh and beyond.
            </p>
          </div>
          
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {businesses.map((business) => (
              <BusinessCard key={business.id} business={business} />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
