import { useState, useEffect } from "react";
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
import { Plus, Edit, Eye, Trash2, Search } from "lucide-react";
import { authService } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Business } from "@shared/schema";

export default function AdminBusinesses() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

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
    imageUrl: "",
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

  const { data: businesses = [], isLoading: businessesLoading } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
    enabled: isAuthenticated,
  });

  const createBusinessMutation = useMutation({
    mutationFn: (businessData: any) => apiRequest("POST", "/api/businesses", businessData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      setIsDialogOpen(false);
      resetForm();
      toast({ title: "Success", description: "Business created successfully!" });
    },
  });

  const updateBusinessMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) =>
      apiRequest("PUT", `/api/businesses/${id}`, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      setIsDialogOpen(false);
      setEditingBusiness(null);
      resetForm();
      toast({ title: "Success", description: "Business updated successfully!" });
    },
  });

  const deleteBusinessMutation = useMutation({
    mutationFn: (businessId: string) => apiRequest("DELETE", `/api/businesses/${businessId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/businesses"] });
      toast({ title: "Success", description: "Business deleted successfully!" });
    },
  });

  const resetForm = () => {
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
      imageUrl: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (editingBusiness) {
      updateBusinessMutation.mutate({
        id: editingBusiness.id,
        data: {
  ...formData,
  imageUrl: formData.imageUrl || editingBusiness?.imageUrl,
  slug,
  isActive: true,
}


      });
    } else {
      createBusinessMutation.mutate({ ...formData, slug, isActive: true });
    }
  };

  const handleEdit = (business: Business) => {
    setEditingBusiness(business);
    setFormData({
      name: business.name,
      category: business.category,
      description: business.description,
      phone: business.phone,
      email: business.email,
      address: business.address,
      fullAddress: business.fullAddress,
      icon: business.icon,
      slug: business.slug,
      imageUrl: business.imageUrl || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (businessId: string) => {
    if (confirm("Are you sure you want to delete this business?")) {
      deleteBusinessMutation.mutate(businessId);
    }
  };

  const filteredBusinesses = businesses.filter(
    (business) =>
      business.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      business.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-background">
      <AdminSidebar onLogout={() => setLocation("/")} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-foreground">Business Management</h2>

            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) {
                  setEditingBusiness(null);
                  resetForm();
                }
              }}
            >
              <DialogTrigger asChild>
                <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
                  <Plus size={16} className="mr-2" /> Add Business
                </Button>
              </DialogTrigger>

              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>{editingBusiness ? "Edit Business" : "Add New Business"}</DialogTitle>
                </DialogHeader>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Business Name</Label>
                      <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
                    </div>

                    <div>
                      <Label>Category</Label>
                      <Select value={formData.category} onValueChange={(v) => setFormData({ ...formData, category: v })}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Category" />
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
                    <Label>Description</Label>
                    <Textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} required />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Phone</Label>
                      <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} required />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required />
                    </div>
                  </div>

                  <div>
                    <Label>Address</Label>
                    <Input value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} required />
                  </div>

                  <div>
                    <Label>Full Address</Label>
                    <Textarea value={formData.fullAddress} onChange={(e) => setFormData({ ...formData, fullAddress: e.target.value })} required />
                  </div>

                  <div>
                    <Label>Business Image</Label>

                    {(formData.imageUrl || editingBusiness?.imageUrl) && (
  <img
    src={formData.imageUrl || editingBusiness?.imageUrl}
    className="w-28 h-28 rounded mb-2 border object-cover"
  />
)}


                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        const fd = new FormData();
                        fd.append("image", file);

                        const res = await fetch("http://localhost:5000/api/upload", {
                          method: "POST",
                          body: fd,
                        });

                        const data = await res.json();

                        setFormData((prev) => ({ ...prev, imageUrl: data.url }));
                      }}
                    />
                  </div>

                  <div className="flex justify-end space-x-4">
                    <Button type="button" variant="outline" onClick={() => setIsDialogOpen(false)}>
                      Cancel
                    </Button>
                    <Button type="submit">
                      {editingBusiness ? "Update Business" : "Create Business"}
                    </Button>
                  </div>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </header>

        <main className="flex-1 p-6 overflow-y-auto">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>All Businesses</span>
                <div className="flex items-center space-x-3">
                  <div className="relative">
                    <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
                    <Input placeholder="Search..." className="w-64 pl-10" value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
                  </div>
                </div>
              </CardTitle>
            </CardHeader>

            <CardContent>
              {businessesLoading ? (
                <div className="flex justify-center py-6">
                  <div className="animate-spin h-16 w-16 rounded-full border-b-2 border-primary" />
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
                    {filteredBusinesses.map((business) => (
                      <TableRow key={business.id}>
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <img
                              src={business.imageUrl || "/placeholder.png"}
                              className="w-10 h-10 rounded object-cover border"
                            />
                            <div>
                              <p className="font-medium">{business.name}</p>
                              <p className="text-xs text-muted-foreground">{business.address}</p>
                            </div>
                          </div>
                        </TableCell>

                        <TableCell>{business.category}</TableCell>

                        <TableCell className="text-sm">
                          <p>{business.phone}</p>
                          <p className="text-muted-foreground">{business.email}</p>
                        </TableCell>

                        <TableCell>
                          <Badge variant={business.isActive ? "default" : "secondary"}>
                            {business.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>

                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button size="sm" variant="ghost" onClick={() => handleEdit(business)}>
                              <Edit size={16} />
                            </Button>

                            <Button size="sm" variant="ghost" asChild>
                              <a href={`/business/${business.slug}`} target="_blank">
                                <Eye size={16} />
                              </a>
                            </Button>

                            <Button size="sm" variant="ghost" className="text-destructive" onClick={() => handleDelete(business.id)}>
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
