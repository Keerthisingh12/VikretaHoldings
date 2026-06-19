import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminSidebar } from "@/components/admin-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Building, Package, Users, TrendingUp, Plus, Edit, Eye, Trash2, Mail } from "lucide-react";
import { authService } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Business, Enquiry, Product } from "@shared/schema";

interface Stats {
  totalBusinesses: number;
  totalProducts: number;
  activeClients: number;
  monthlyRevenue: string;
}

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    description: "",
    phone: "",
    email: "",
    address: "",
    fullAddress: "",
    icon: "fas fa-building",
    slug: "",
  });

  useEffect(() => {
    const checkAuth = async () => {
      const user = await authService.verifyToken();
      if (!user) {
        setLocation("/admin");
        return;
      }
      setIsAuthenticated(true);
    };
    checkAuth();
  }, [setLocation]);

  const { data: stats } = useQuery<Stats>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated,
  });

  const { data: businesses = [], isLoading: businessesLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
    enabled: isAuthenticated,
  });

  const { data: enquiries = [], isLoading: enquiriesLoading } = useQuery<Enquiry[]>({
    queryKey: ["/api/admin/enquiries"],
    enabled: isAuthenticated,
  });

  // Fetch all products to display product names in enquiries
  const { data: allProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/admin/all-products"],
    enabled: isAuthenticated,
  });

  // Create a map of product ID to product name
  const productMap = new Map(allProducts.map(p => [p.id, p.name]));

  const createBusinessMutation = useMutation({
    mutationFn: (businessData: any) => apiRequest("POST", "/api/businesses", businessData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      setIsDialogOpen(false);
      setFormData({
        name: "",
        category: "",
        description: "",
        phone: "",
        email: "",
        address: "",
        fullAddress: "",
        icon: "fas fa-building",
        slug: "",
      });
      toast({
        title: "Success",
        description: "Business created successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create business",
        variant: "destructive",
      });
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: (businessId: string) => apiRequest("DELETE", `/api/businesses/${businessId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      toast({
        title: "Success",
        description: "Business deleted successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete business",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    setLocation("/");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Generate slug from name
    const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
    
    createBusinessMutation.mutate({
      ...formData,
      slug,
      isActive: true,
    });
  };

  const handleDelete = (businessId: string) => {
    if (confirm("Are you sure you want to delete this business?")) {
      deleteBusinessMutation.mutate(businessId);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar onLogout={handleLogout} />
      
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground" data-testid="dashboard-title">Dashboard</h2>
            <div className="flex items-center space-x-4">
              <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90" data-testid="add-business-btn">
                    <Plus className="mr-2" size={16} />
                    Add Business
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Add New Business</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="name">Business Name</Label>
                        <Input
                          id="name"
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          required
                          data-testid="business-name-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select value={formData.category} onValueChange={(value) => setFormData({ ...formData, category: value })}>
                          <SelectTrigger data-testid="business-category-select">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Fashion & Apparel">Fashion & Apparel</SelectItem>
                            <SelectItem value="Food & Beverages">Food & Beverages</SelectItem>
                            <SelectItem value="Beverages">Beverages</SelectItem>
                            <SelectItem value="Electronics">Electronics</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <Textarea
                        id="description"
                        value={formData.description}
                        onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        required
                        data-testid="business-description-input"
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="phone">Phone</Label>
                        <Input
                          id="phone"
                          value={formData.phone}
                          onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                          required
                          data-testid="business-phone-input"
                        />
                      </div>
                      <div>
                        <Label htmlFor="email">Email</Label>
                        <Input
                          id="email"
                          type="email"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          data-testid="business-email-input"
                        />
                      </div>
                    </div>
                    
                    <div>
                      <Label htmlFor="address">Address</Label>
                      <Input
                        id="address"
                        value={formData.address}
                        onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                        required
                        data-testid="business-address-input"
                      />
                    </div>
                    
                    <div>
                      <Label htmlFor="fullAddress">Full Address</Label>
                      <Textarea
                        id="fullAddress"
                        value={formData.fullAddress}
                        onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })}
                        required
                        data-testid="business-full-address-input"
                      />
                    </div>
                    
                    <div className="flex justify-end space-x-4">
                      <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createBusinessMutation.isPending}
                        data-testid="create-business-submit"
                      >
                        {createBusinessMutation.isPending ? "Creating..." : "Create Business"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
              
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <Building className="text-primary-foreground" size={16} />
                </div>
                <span className="text-foreground font-medium">Admin</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-6 overflow-y-auto">
          {/* Stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mr-4">
                    <Building className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Total Businesses</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="stat-total-businesses">
                      {stats?.totalBusinesses || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-secondary/20 flex items-center justify-center mr-4">
                    <Package className="text-secondary" size={20} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Total Products</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="stat-total-products">
                      {stats?.totalProducts || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-accent/20 flex items-center justify-center mr-4">
                    <Users className="text-accent" size={20} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Active Clients</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="stat-active-clients">
                      {stats?.activeClients || 0}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center">
                  <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center mr-4">
                    <TrendingUp className="text-primary" size={20} />
                  </div>
                  <div>
                    <p className="text-muted-foreground text-sm">Monthly Revenue</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="stat-monthly-revenue">
                      {stats?.monthlyRevenue || "₹0"}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Businesses Management Table */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Manage Businesses</span>
                <div className="flex items-center space-x-3">
                  <Input 
                    placeholder="Search businesses..." 
                    className="w-64"
                    data-testid="search-businesses"
                  />
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {businessesLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Business</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {businesses.map((business) => (
                      <TableRow key={business.id} data-testid={`business-row-${business.slug}`}>
                        <TableCell>
                          <div className="flex items-center">
                            <i className={`${business.icon} text-primary mr-3`}></i>
                            <div>
                              <p className="font-medium text-foreground">{business.name}</p>
                              <p className="text-sm text-muted-foreground">{business.address}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">{business.category}</TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{business.phone}</p>
                            <p className="text-muted-foreground">{business.email}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={business.isActive ? "default" : "secondary"}
                            data-testid={`business-status-${business.slug}`}
                          >
                            {business.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm" 
                              variant="ghost"
                              data-testid={`edit-business-${business.slug}`}
                            >
                              <Edit size={16} />
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              asChild
                              data-testid={`view-business-${business.slug}`}
                            >
                              <a href={`/business/${business.slug}`} target="_blank" rel="noopener noreferrer">
                                <Eye size={16} />
                              </a>
                            </Button>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => handleDelete(business.id)}
                              className="text-destructive hover:text-destructive/80"
                              data-testid={`delete-business-${business.slug}`}
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>

          {/* Enquiries Section */}
          <Card className="mt-8">
            <CardHeader>
              <CardTitle className="flex items-center">
                <Mail className="mr-2" size={20} />
                Product Enquiries
              </CardTitle>
            </CardHeader>
            <CardContent>
              {enquiriesLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                </div>
              ) : enquiries.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No enquiries yet
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Customer</TableHead>
                      <TableHead>Contact</TableHead>
                      <TableHead>Message</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {enquiries.map((enquiry) => (
                      <TableRow key={enquiry.id}>
                        <TableCell className="font-medium">
                          {enquiry.productId 
                            ? (productMap.get(enquiry.productId) || enquiry.productId.substring(0, 8) + "...")
                            : "Business Enquiry"}
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">{enquiry.name}</p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="text-sm">
                            <p>{enquiry.email}</p>
                            <p className="text-muted-foreground">{enquiry.phone}</p>
                          </div>
                        </TableCell>
                        <TableCell className="max-w-xs truncate">
                          {enquiry.message || "No message"}
                        </TableCell>
                        <TableCell>
                          <Badge 
                            variant={
                              enquiry.status === "resolved" ? "default" : 
                              enquiry.status === "contacted" ? "secondary" : 
                              "outline"
                            }
                          >
                            {enquiry.status}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-sm text-muted-foreground">
                          {new Date(enquiry.createdAt).toLocaleDateString()}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Select
                              value={enquiry.status}
                              onValueChange={(value) => {
                                apiRequest("PUT", `/api/admin/enquiries/${enquiry.id}`, { status: value })
                                  .then(() => {
                                    queryClient.invalidateQueries({ queryKey: ["/api/admin/enquiries"] });
                                    toast({
                                      title: "Success",
                                      description: "Enquiry status updated",
                                    });
                                  })
                                  .catch((error: any) => {
                                    toast({
                                      title: "Error",
                                      description: error.message || "Failed to update status",
                                      variant: "destructive",
                                    });
                                  });
                              }}
                            >
                              <SelectTrigger className="w-32">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="pending">Pending</SelectItem>
                                <SelectItem value="contacted">Contacted</SelectItem>
                                <SelectItem value="resolved">Resolved</SelectItem>
                              </SelectContent>
                            </Select>
                            <Button 
                              size="sm" 
                              variant="ghost"
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this enquiry?")) {
                                  apiRequest("DELETE", `/api/admin/enquiries/${enquiry.id}`)
                                    .then(() => {
                                      queryClient.invalidateQueries({ queryKey: ["/api/admin/enquiries"] });
                                      toast({
                                        title: "Success",
                                        description: "Enquiry deleted successfully",
                                      });
                                    })
                                    .catch((error: any) => {
                                      toast({
                                        title: "Error",
                                        description: error.message || "Failed to delete enquiry",
                                        variant: "destructive",
                                      });
                                    });
                                }
                              }}
                              className="text-destructive hover:text-destructive/80"
                            >
                              <Trash2 size={16} />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </main>
      </div>
    </div>
  );
}
