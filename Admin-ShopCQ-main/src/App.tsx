import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AdminLayout } from "./components/Layout/AdminLayout";
import { DeliveryBoyLayout } from "./components/Layout/DeliveryBoyLayout";
import { ProtectedRoute } from "./components/ProtectedRoute";
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import { Dashboard } from "./pages/admin/Dashboard";
import { Products } from "./pages/admin/Products";
import { AddProduct } from "./pages/admin/AddProduct";
import { Categories } from "./pages/admin/Categories";
import { AddCategory } from "./pages/admin/AddCategory";
import { Materials } from "./pages/admin/Materials";
import { AddMaterial } from "./pages/admin/AddMaterial";
import { Orders } from "./pages/admin/Orders";
import { Users } from "./pages/admin/Users";
import { Coupons } from "./pages/admin/Coupons";
import { AddCoupon } from "./pages/admin/AddCoupon";
import { SubCategories } from "./pages/admin/SubCategories";
import { AddSubCategory } from "./pages/admin/AddSubCategory";
import Payments from "./pages/admin/Payments";
import { Banners } from "./pages/admin/Banners";
import { AddBanner } from "./pages/admin/AddBanner";
import { Colors } from "./pages/admin/Colors";
import { Fabrics } from "./pages/admin/Fabrics";
import { AccessoryTypes } from "./pages/admin/AccessoryTypes";
import { Sizes } from "./pages/admin/Sizes";
import { SleeveTypes } from "./pages/admin/SleeveTypes";
import { FitTypes } from "./pages/admin/FitTypes";
import { Patterns } from "./pages/admin/Patterns";
import { DeliveryBoys } from "./pages/admin/DeliveryBoys";
import { DeliveryBoyLogin } from "./pages/DeliveryBoyLogin";
import DeliveryBoyDashboard from "./pages/delivery-boy/DeliveryBoyDashboard";
import Deliveries from "./pages/delivery-boy/Deliveries";
import { Profile } from "./pages/delivery-boy/Profile";
import Settings from "./pages/admin/Settings";
import AdminDeliveries from "./pages/admin/Deliveries";
import AdminLogin from "./pages/AdminLogin";
import Feedback from "./pages/delivery-boy/Feedback";
import HelpCenter from "./pages/delivery-boy/HelpCenter";
import DriverSafety from "./pages/delivery-boy/DriverSafety";
import Earnings from "./pages/delivery-boy/Earnings";
import Support from "./pages/delivery-boy/Support";
import DeliveryBoySettings from "./pages/delivery-boy/Settings";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Index />} />

          {/* Delivery Boy Routes */}
          <Route path="/delivery-boy/login" element={<DeliveryBoyLogin />} />
          <Route path="/delivery-boy/dashboard" element={
            <DeliveryBoyLayout>
              <DeliveryBoyDashboard deliveryBoyId={3} />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/deliveries" element={
            <DeliveryBoyLayout>
              <Deliveries />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/profile" element={
            <DeliveryBoyLayout>
              <Profile />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/feedback" element={
            <DeliveryBoyLayout>
              <Feedback />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/help-center" element={
            <DeliveryBoyLayout>
              <HelpCenter />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/driver-safety" element={
            <DeliveryBoyLayout>
              <DriverSafety />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/earnings" element={
            <DeliveryBoyLayout>
              <Earnings />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/support" element={
            <DeliveryBoyLayout>
              <Support />
            </DeliveryBoyLayout>
          } />
          <Route path="/delivery-boy/settings" element={
            <DeliveryBoyLayout>
              <DeliveryBoySettings />
            </DeliveryBoyLayout>
          } />

          {/* Admin Routes */}
          <Route path="/admin" element={
            <ProtectedRoute>
              <AdminLayout><Dashboard /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/products" element={
            <ProtectedRoute>
              <AdminLayout><Products /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/products/add" element={
            <ProtectedRoute>
              <AdminLayout><AddProduct /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/categories" element={
            <ProtectedRoute>
              <AdminLayout><Categories /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/categories/add" element={
            <ProtectedRoute>
              <AdminLayout><AddCategory /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/materials" element={
            <ProtectedRoute>
              <AdminLayout><Materials /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/materials/add" element={
            <ProtectedRoute>
              <AdminLayout><AddMaterial /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/orders" element={
            <ProtectedRoute>
              <AdminLayout><Orders /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/users" element={
            <ProtectedRoute>
              <AdminLayout><Users /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/delivery-boys" element={
            <ProtectedRoute>
              <AdminLayout><DeliveryBoys /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/deliveries" element={
            <ProtectedRoute>
              <AdminLayout>
                <AdminDeliveries />
              </AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/coupons" element={
            <ProtectedRoute>
              <AdminLayout><Coupons /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/coupons/add" element={
            <ProtectedRoute>
              <AdminLayout><AddCoupon /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/subcategories" element={
            <ProtectedRoute>
              <AdminLayout><SubCategories /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/subcategories/add" element={
            <ProtectedRoute>
              <AdminLayout><AddSubCategory /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/payments" element={
            <ProtectedRoute>
              <AdminLayout><Payments /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/banners" element={
            <ProtectedRoute>
              <AdminLayout><Banners /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/banners/add" element={
            <ProtectedRoute>
              <AdminLayout><AddBanner /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/colors" element={
            <ProtectedRoute>
              <AdminLayout><Colors /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/fabrics" element={
            <ProtectedRoute>
              <AdminLayout><Fabrics /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/accessory-types" element={
            <ProtectedRoute>
              <AdminLayout><AccessoryTypes /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/sizes" element={
            <ProtectedRoute>
              <AdminLayout><Sizes /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/sleeve-types" element={
            <ProtectedRoute>
              <AdminLayout><SleeveTypes /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/fit-types" element={
            <ProtectedRoute>
              <AdminLayout><FitTypes /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/patterns" element={
            <ProtectedRoute>
              <AdminLayout><Patterns /></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/contact" element={
            <ProtectedRoute>
              <AdminLayout><div className="p-6"><h1 className="text-2xl font-bold">Contact/Enquiries</h1><p className="text-gray-600">Contact management coming soon...</p></div></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/returns" element={
            <ProtectedRoute>
              <AdminLayout><div className="p-6"><h1 className="text-2xl font-bold">Return Products</h1><p className="text-gray-600">Return management coming soon...</p></div></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/exchanges" element={
            <ProtectedRoute>
              <AdminLayout><div className="p-6"><h1 className="text-2xl font-bold">Exchange Products</h1><p className="text-gray-600">Exchange management coming soon...</p></div></AdminLayout>
            </ProtectedRoute>
          } />
          <Route path="/admin/settings" element={
            <ProtectedRoute>
              <AdminLayout><Settings /></AdminLayout>
            </ProtectedRoute>
          } />
          {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;