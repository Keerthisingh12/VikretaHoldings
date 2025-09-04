import { Link } from "wouter";
import { Building, Facebook, Instagram, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import type { Business } from "@shared/schema";

export function Footer() {
  const { data: businesses = [] } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
  });

  return (
    <footer className="bg-card border-t border-border py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="flex items-center space-x-2 mb-4">
              <div className="w-8 h-8 rounded-full gradient-gold flex items-center justify-center">
                <Building className="text-background" size={16} />
              </div>
              <h5 className="text-xl font-bold text-primary">Vikreta</h5>
            </div>
            <p className="text-muted-foreground mb-4">
              Leading MSME holding company based in Bhopal, empowering businesses across multiple verticals.
            </p>
            <div className="flex space-x-4">
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="social-facebook">
                <Facebook size={20} />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="social-instagram">
                <Instagram size={20} />
              </a>
              <a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="social-linkedin">
                <Linkedin size={20} />
              </a>
            </div>
          </div>
          
          <div>
            <h6 className="font-semibold mb-4 text-foreground">Our Businesses</h6>
            <ul className="space-y-2">
              {businesses.map((business) => (
                <li key={business.id}>
                  <Link href={`/business/${business.slug}`}>
                    <span className="text-muted-foreground hover:text-primary transition-colors cursor-pointer" data-testid={`footer-business-${business.slug}`}>
                      {business.name}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          <div>
            <h6 className="font-semibold mb-4 text-foreground">Quick Links</h6>
            <ul className="space-y-2">
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="footer-about">About Us</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="footer-contact">Contact</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="footer-careers">Careers</a></li>
              <li><a href="#" className="text-muted-foreground hover:text-primary transition-colors" data-testid="footer-privacy">Privacy Policy</a></li>
            </ul>
          </div>
          
          <div>
            <h6 className="font-semibold mb-4 text-foreground">Contact Info</h6>
            <div className="space-y-2 text-muted-foreground">
              <div className="flex items-center">
                <Mail className="mr-2" size={16} />
                <span data-testid="contact-email">info@vikreta.com</span>
              </div>
              <div className="flex items-center">
                <Phone className="mr-2" size={16} />
                <span data-testid="contact-phone">+91 9876543210</span>
              </div>
              <div className="flex items-start">
                <MapPin className="mr-2 mt-1" size={16} />
                <span data-testid="contact-address">MP Nagar Zone-I, Bhopal, Madhya Pradesh 462011</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
          <p data-testid="copyright">&copy; 2024 Vikreta. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
