import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { AdminSidebar } from "@/components/admin-sidebar";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit, Trash2, Search } from "lucide-react";
import { authService } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Business, Product } from "@shared/schema";

export default function AdminProducts() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBusiness, setSelectedBusiness] = useState<string>("all");

  const [formData, setFormData] = useState({
    name: "",
    description: "",
    price: "",
    category: "",
    businessId: "",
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

  const { data: businesses = [] } = useQuery<Business[]>({
    queryKey: ["/api/businesses"],
    enabled: isAuthenticated,
  });

  const { data: allProducts = [], isLoading: productsLoading } = useQuery<Product[]>({
    queryKey: ["/api/products/all"],
    queryFn: async () => {
      const products: Product[] = [];
      for (const business of businesses) {
        const businessProducts = await queryClient.fetchQuery<Product[]>({
          queryKey: ["/api/businesses", business.id, "products"],
        });
        products.push(...businessProducts);
      }
      return products;
    },
    enabled: isAuthenticated && businesses.length > 0,
  });

  const createProductMutation = useMutation({
    mutationFn: (productData: any) => apiRequest("POST", "/api/products", productData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/all"] });
      if (formData.businessId) {
        queryClient.invalidateQueries({
          queryKey: ["/api/businesses", formData.businessId, "products"],
        });
      }
      setIsDialogOpen(false);
      resetForm();
      toast({
        title: "Success",
        description: "Product created successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create product",
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => {
      const finalData = {
        ...data,
        imageUrl:
          (data.imageUrl && data.imageUrl.trim() !== "")
            ? data.imageUrl
            : editingProduct?.imageUrl || "",
      };
      return apiRequest("PUT", `/api/products/${id}`, finalData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/all"] });
      setIsDialogOpen(false);
      setEditingProduct(null);
      resetForm();
      toast({
        title: "Success",
        description: "Product updated successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update product",
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: (productId: string) => apiRequest("DELETE", `/api/products/${productId}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products/all"] });
      toast({
        title: "Success",
        description: "Product deleted successfully!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to delete product",
        variant: "destructive",
      });
    },
  });

  const handleLogout = () => {
    setLocation("/");
  };

  const resetForm = () => {
    setFormData({
      name: "",
      description: "",
      price: "",
      category: "",
      businessId: "",
      imageUrl: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const productDataBase = {
      ...formData,
      price: parseInt(formData.price || "0") * 100,
      isActive: true,
    };

    if (editingProduct) {
      const productData = {
        ...productDataBase,
        imageUrl:
          formData.imageUrl && formData.imageUrl.trim() !== ""
            ? formData.imageUrl
            : editingProduct.imageUrl || "",
      };

      updateProductMutation.mutate({
        id: editingProduct.id,
        data: productData,
      });
    } else {
      createProductMutation.mutate(productDataBase);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      description: product.description,
      price: (product.price / 100).toString(),
      category: product.category,
      businessId: product.businessId,
      imageUrl: product.imageUrl || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = (productId: string) => {
    if (confirm("Are you sure you want to delete this product?")) {
      deleteProductMutation.mutate(productId);
    }
  };

  const getBusinessName = (businessId: string) => {
    const business = businesses.find((b) => b.id === businessId);
    return business?.name || "Unknown Business";
  };

  const filteredProducts = allProducts.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesBusiness =
      selectedBusiness === "all" || product.businessId === selectedBusiness;
    return matchesSearch && matchesBusiness;
  });

  const formatPrice = (priceInPaise: number) => {
    return `₹${(priceInPaise / 100).toLocaleString("en-IN")}`;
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
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <h2
              className="text-2xl font-bold text-foreground"
              data-testid="products-title"
            >
              Product Management
            </h2>
            <Dialog
              open={isDialogOpen}
              onOpenChange={(open) => {
                setIsDialogOpen(open);
                if (!open) {
                  setEditingProduct(null);
                  resetForm();
                }
              }}
            >
              <DialogTrigger asChild>
                <Button
                  className="bg-primary text-primary-foreground hover:bg-primary/90"
                  data-testid="add-product-btn"
                >
                  <Plus className="mr-2" size={16} />
                  Add Product
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>
                    {editingProduct ? "Edit Product" : "Add New Product"}
                  </DialogTitle>
                </DialogHeader>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="name">Product Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) =>
                          setFormData({ ...formData, name: e.target.value })
                        }
                        required
                        data-testid="product-name-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category">Category</Label>
                      <Input
                        id="category"
                        value={formData.category}
                        onChange={(e) =>
                          setFormData({ ...formData, category: e.target.value })
                        }
                        required
                        data-testid="product-category-input"
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="description">Description</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          description: e.target.value,
                        })
                      }
                      required
                      data-testid="product-description-input"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="price">Price (₹)</Label>
                      <Input
                        id="price"
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.price}
                        onChange={(e) =>
                          setFormData({ ...formData, price: e.target.value })
                        }
                        required
                        data-testid="product-price-input"
                      />
                    </div>
                    <div>
                      <Label htmlFor="business">Business</Label>
                      <Select
                        value={formData.businessId}
                        onValueChange={(value) =>
                          setFormData({ ...formData, businessId: value })
                        }
                      >
                        <SelectTrigger data-testid="product-business-select">
                          <SelectValue placeholder="Select business" />
                        </SelectTrigger>
                        <SelectContent>
                          {businesses.map((business) => (
                            <SelectItem key={business.id} value={business.id}>
                              {business.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <Label>Product Image</Label>

                    {(formData.imageUrl || editingProduct?.imageUrl) && (
                      <img
                        src={formData.imageUrl || editingProduct?.imageUrl || ""}
                        alt="Preview"
                        className="w-24 h-24 rounded object-cover mb-2 border"
                      />
                    )}

                    <input
                      type="file"
                      accept="image/*"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;

                        const formDataUpload = new FormData();
                        formDataUpload.append("image", file);

                        const res = await fetch(
                          "http://localhost:5000/api/upload",
                          {
                            method: "POST",
                            body: formDataUpload,
                          },
                        );

                        const data = await res.json();

                        setFormData((prev) => ({
                          ...prev,
                          imageUrl: data.url,
                        }));

                        toast({
                          title: "Image uploaded",
                          description: "Product image uploaded successfully.",
                        });
                      }}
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
                      disabled={
                        createProductMutation.isPending ||
                        updateProductMutation.isPending
                      }
                      data-testid="create-product-submit"
                    >
                      {createProductMutation.isPending ||
                      updateProductMutation.isPending
                        ? editingProduct
                          ? "Updating..."
                          : "Creating..."
                        : editingProduct
                        ? "Update Product"
                        : "Create Product"}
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
                <span>All Products</span>
                <div className="flex items-center space-x-3">
                  <Select
                    value={selectedBusiness}
                    onValueChange={setSelectedBusiness}
                  >
                    <SelectTrigger className="w-48">
                      <SelectValue placeholder="Filter by business" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Businesses</SelectItem>
                      {businesses.map((business) => (
                        <SelectItem key={business.id} value={business.id}>
                          {business.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <div className="relative">
                    <Search
                      className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground"
                      size={16}
                    />
                    <Input
                      placeholder="Search products..."
                      className="w-64 pl-10"
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      data-testid="search-products"
                    />
                  </div>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {productsLoading ? (
                <div className="flex justify-center py-8">
                  <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-primary"></div>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Product</TableHead>
                      <TableHead>Business</TableHead>
                      <TableHead>Category</TableHead>
                      <TableHead>Price</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        data-testid={`product-row-${product.id}`}
                      >
                        <TableCell>
                          <div className="flex items-center">
                            <img
                              src={
                                product.imageUrl ||
                                "https://images.unsplash.com/photo-1586706811890-81ad4509abf7?auto=format&fit=crop&w=60&h=60"
                              }
                              alt={product.name}
                              className="w-12 h-12 rounded object-cover mr-3"
                            />
                            <div>
                              <p className="font-medium text-foreground">
                                {product.name}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {product.description.substring(0, 50)}...
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {getBusinessName(product.businessId)}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {product.category}
                        </TableCell>
                        <TableCell className="font-semibold">
                          {formatPrice(product.price)}
                        </TableCell>
                        <TableCell>
                          <Badge
                            variant={
                              product.isActive ? "default" : "secondary"
                            }
                            data-testid={`product-status-${product.id}`}
                          >
                            {product.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleEdit(product)}
                              data-testid={`edit-product-${product.id}`}
                            >
                              <Edit size={16} />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleDelete(product.id)}
                              className="text-destructive hover:text-destructive/80"
                              data-testid={`delete-product-${product.id}`}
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
