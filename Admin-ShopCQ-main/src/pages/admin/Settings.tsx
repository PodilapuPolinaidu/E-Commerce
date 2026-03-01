// import React, { useState, useEffect } from 'react';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import { Textarea } from '@/components/ui/textarea';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
// import { Badge } from '@/components/ui/badge';
// import { Separator } from '@/components/ui/separator';
// import { 
//   Settings as SettingsIcon, 
//   FileText, 
//   Phone, 
//   Mail, 
//   MapPin, 
//   Globe, 
//   Image, 
//   Save, 
//   Eye, 
//   Edit3,
//   Users,
//   Shield,
//   HelpCircle,
//   Info,
//   Facebook,
//   Twitter,
//   Instagram,
//   Linkedin,
//   Youtube,
//   Plus,
//   Trash2,
//   Loader2,
//   Upload,
//   Download
// } from 'lucide-react';
// import { toast } from 'sonner';
// import { useCMS } from '@/hooks/useCMS';
// import { cmsService, generateSlug, validateCMSPage, sanitizeHTML } from '@/lib/cmsApi';
// import { CMSPage, CreateCMSPageData, UpdateCMSPageData } from '@/lib/cmsApi';

// interface CMSContent {
//   id: string;
//   title: string;
//   content: string;
//   metaTitle?: string;
//   metaDescription?: string;
//   isActive: boolean;
//   lastUpdated: string;
// }

// interface ContactInfo {
//   phone: string;
//   email: string;
//   address: string;
//   workingHours: string;
//   supportEmail: string;
// }

// interface SocialMedia {
//   facebook: string;
//   twitter: string;
//   instagram: string;
//   linkedin: string;
//   youtube: string;
// }

// interface SiteSettings {
//   siteName: string;
//   siteDescription: string;
//   logo: string;
//   favicon: string;
//   primaryColor: string;
//   secondaryColor: string;
// }

// export default function Settings() {
//   const [activeTab, setActiveTab] = useState('general');
//   const [saved, setSaved] = useState(false);

//   // Use CMS hook for dynamic data
//   const {
//     pages: cmsPages,
//     contactInfo,
//     siteSettings,
//     loading,
//     error,
//     updatePage,
//     updateContactInfo,
//     updateSiteSettings,
//     togglePageStatus,
//     refreshPages,
//     refreshContactInfo,
//     refreshSiteSettings
//   } = useCMS();

//   // Convert API pages to component format and manage local state
//   const [convertedPages, setConvertedPages] = useState<CMSContent[]>([]);
  
//   useEffect(() => {
//     if (cmsPages && Array.isArray(cmsPages)) {
//       const converted = cmsPages.map(page => ({
//         id: page.id,
//         title: page.title,
//         content: page.content,
//         metaTitle: page.metaTitle,
//         metaDescription: page.metaDescription,
//         isActive: page.isActive,
//         lastUpdated: page.updatedAt
//       }));
//       setConvertedPages(converted);
//     } else {
//       // Fallback data when API fails
//       setConvertedPages([
//         {
//           id: 'about-us',
//           title: 'About Us',
//           content: '<h2>Welcome to Qshop</h2><p>Qshop is your premier destination for high-quality fashion and accessories.</p>',
//           metaTitle: 'About Us - Qshop',
//           metaDescription: 'Learn about Qshop, our mission, vision, and commitment to providing quality fashion products.',
//           isActive: true,
//           lastUpdated: new Date().toISOString()
//         },
//         {
//           id: 'contact-us',
//           title: 'Contact Us',
//           content: '<h2>Get in Touch</h2><p>We\'d love to hear from you! Contact our team for support.</p>',
//           metaTitle: 'Contact Us - Qshop',
//           metaDescription: 'Contact Qshop for customer support, inquiries, and assistance with your orders.',
//           isActive: true,
//           lastUpdated: new Date().toISOString()
//         },
//         {
//           id: 'privacy-policy',
//           title: 'Privacy Policy',
//           content: '<h2>Privacy Policy</h2><p>Learn about how Qshop collects, uses, and protects your personal information.</p>',
//           metaTitle: 'Privacy Policy - Qshop',
//           metaDescription: 'Learn about how Qshop collects, uses, and protects your personal information.',
//           isActive: true,
//           lastUpdated: new Date().toISOString()
//         },
//         {
//           id: 'terms-of-service',
//           title: 'Terms of Service',
//           content: '<h2>Terms of Service</h2><p>Read Qshop\'s terms of service and conditions for using our website and services.</p>',
//           metaTitle: 'Terms of Service - Qshop',
//           metaDescription: 'Read Qshop\'s terms of service and conditions for using our website and services.',
//           isActive: true,
//           lastUpdated: new Date().toISOString()
//         }
//       ]);
//     }
//   }, [cmsPages]);

//   // Contact Information State - use API data or fallback
//   const [localContactInfo, setLocalContactInfo] = useState<ContactInfo>({
//     phone: contactInfo?.phone || '+1 (555) 123-4567',
//     email: contactInfo?.email || 'info@qshop.com',
//     address: contactInfo?.address || '123 Fashion Street, Style City, SC 12345',
//     workingHours: contactInfo?.workingHours || 'Monday - Friday: 9:00 AM - 6:00 PM',
//     supportEmail: contactInfo?.supportEmail || 'support@qshop.com'
//   });

//   // Social Media State
//   const [socialMedia, setSocialMedia] = useState<SocialMedia>({
//     facebook: contactInfo?.socialMedia?.facebook || 'https://facebook.com/qshop',
//     twitter: contactInfo?.socialMedia?.twitter || 'https://twitter.com/qshop',
//     instagram: contactInfo?.socialMedia?.instagram || 'https://instagram.com/qshop',
//     linkedin: contactInfo?.socialMedia?.linkedin || 'https://linkedin.com/company/qshop',
//     youtube: contactInfo?.socialMedia?.youtube || 'https://youtube.com/qshop'
//   });

//   // Site Settings State - use API data or fallback
//   const [localSiteSettings, setLocalSiteSettings] = useState<SiteSettings>({
//     siteName: siteSettings?.siteName || 'Qshop',
//     siteDescription: siteSettings?.siteDescription || 'Your Premier Fashion Destination',
//     logo: siteSettings?.logo || '/images/Qshop.png',
//     favicon: siteSettings?.favicon || '/favicon.ico',
//     primaryColor: siteSettings?.primaryColor || '#ec4899',
//     secondaryColor: siteSettings?.secondaryColor || '#8b5cf6'
//   });

//   const handleSaveCMS = async (pageId: string) => {
//     try {
//       const page = convertedPages.find(p => p.id === pageId);
//       if (!page) return;
      
//       const success = await updatePage(pageId, {
//         title: page.title,
//         content: page.content,
//         metaTitle: page.metaTitle,
//         metaDescription: page.metaDescription,
//       });
      
//       if (success) {
//         await refreshPages();
//       }
//     } catch (error) {
//       toast.error('Failed to update content');
//     }
//   };

//   const handleSaveContact = async () => {
//     try {
//       const success = await updateContactInfo({
//         ...localContactInfo,
//         socialMedia: {
//           facebook: socialMedia.facebook,
//           twitter: socialMedia.twitter,
//           instagram: socialMedia.instagram,
//           linkedin: socialMedia.linkedin,
//           youtube: socialMedia.youtube
//         }
//       });
//       if (success) {
//         await refreshContactInfo();
//       }
//     } catch (error) {
//       toast.error('Failed to update contact information');
//     }
//   };

//   const handleSaveSocial = async () => {
//     try {
//       const success = await updateContactInfo({
//         ...localContactInfo,
//         socialMedia: {
//           facebook: socialMedia.facebook,
//           twitter: socialMedia.twitter,
//           instagram: socialMedia.instagram,
//           linkedin: socialMedia.linkedin,
//           youtube: socialMedia.youtube
//         }
//       });
//       if (success) {
//         await refreshContactInfo();
//       }
//     } catch (error) {
//       toast.error('Failed to update social media links');
//     }
//   };

//   const handleSaveSite = async () => {
//     try {
//       const success = await updateSiteSettings(localSiteSettings);
//       if (success) {
//         await refreshSiteSettings();
//       }
//     } catch (error) {
//       toast.error('Failed to update site settings');
//     }
//   };

//   const handleTogglePageStatus = async (pageId: string) => {
//     try {
//       const success = await togglePageStatus(pageId);
//       if (success) {
//         await refreshPages();
//       }
//     } catch (error) {
//       toast.error('Failed to toggle page status');
//     }
//   };

//   return (
//     <div className="space-y-6">
//       {error && (
//         <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
//           <div className="flex items-center gap-2">
//             <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
//             <p className="text-yellow-800 text-sm">
//               CMS API is not available. Showing demo data. Changes will not be saved.
//             </p>
//           </div>
//         </div>
//       )}
      
//       <div className="flex items-center justify-between">
//         <div>
//           <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
//           <p className="text-gray-600 mt-1">Manage your website content and configuration</p>
//         </div>
//         <Badge variant="secondary" className="text-sm">
//           {convertedPages.filter(p => p.isActive).length} Active Pages
//         </Badge>
//       </div>

//       <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
//         <TabsList className="grid w-full grid-cols-4">
//           <TabsTrigger value="general" className="flex items-center gap-2">
//             <SettingsIcon className="h-4 w-4" />
//             General
//           </TabsTrigger>
//           <TabsTrigger value="cms" className="flex items-center gap-2">
//             <FileText className="h-4 w-4" />
//             CMS Pages
//           </TabsTrigger>
//           <TabsTrigger value="contact" className="flex items-center gap-2">
//             <Phone className="h-4 w-4" />
//             Contact
//           </TabsTrigger>
//           <TabsTrigger value="social" className="flex items-center gap-2">
//             <Globe className="h-4 w-4" />
//             Social
//           </TabsTrigger>
//         </TabsList>

//         {/* General Settings */}
//         <TabsContent value="general" className="space-y-6">
//           <Card>
//         <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <SettingsIcon className="h-5 w-5" />
//                 Site Settings
//               </CardTitle>
//               <CardDescription>
//                 Configure your website's basic information and appearance
//               </CardDescription>
//         </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                   <div>
//                   <Label htmlFor="siteName">Site Name</Label>
//                   <Input
//                     id="siteName"
//                     value={localSiteSettings.siteName}
//                     onChange={(e) => setLocalSiteSettings(prev => ({ ...prev, siteName: e.target.value }))}
//                     placeholder="Enter site name"
//                   />
//                 </div>
//                 <div>
//                   <Label htmlFor="siteDescription">Site Description</Label>
//                   <Input
//                     id="siteDescription"
//                     value={localSiteSettings.siteDescription}
//                     onChange={(e) => setLocalSiteSettings(prev => ({ ...prev, siteDescription: e.target.value }))}
//                     placeholder="Enter site description"
//                   />
//                     </div>
//                     <div>
//                   <Label htmlFor="primaryColor">Primary Color</Label>
//                   <Input
//                     id="primaryColor"
//                     type="color"
//                     value={localSiteSettings.primaryColor}
//                     onChange={(e) => setLocalSiteSettings(prev => ({ ...prev, primaryColor: e.target.value }))}
//                     className="h-10"
//                   />
//                     </div>
//                     <div>
//                   <Label htmlFor="secondaryColor">Secondary Color</Label>
//                   <Input
//                     id="secondaryColor"
//                     type="color"
//                     value={localSiteSettings.secondaryColor}
//                     onChange={(e) => setLocalSiteSettings(prev => ({ ...prev, secondaryColor: e.target.value }))}
//                     className="h-10"
//                   />
//                 </div>
//               </div>
//               <Button onClick={handleSaveSite} disabled={loading} className="w-full">
//                 <Save className="h-4 w-4 mr-2" />
//                 {loading ? 'Saving...' : 'Save Site Settings'}
//               </Button>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         {/* CMS Pages */}
//         <TabsContent value="cms" className="space-y-6">
//           <div className="grid gap-6">
//             {convertedPages.map((page) => (
//               <Card key={page.id}>
//                 <CardHeader>
//                   <div className="flex items-center justify-between">
//                     <div className="flex items-center gap-3">
//                       <CardTitle className="flex items-center gap-2">
//                         {page.title === 'About Us' && <Info className="h-5 w-5" />}
//                         {page.title === 'Contact Us' && <Phone className="h-5 w-5" />}
//                         {page.title === 'Privacy Policy' && <Shield className="h-5 w-5" />}
//                         {page.title === 'Terms of Service' && <FileText className="h-5 w-5" />}
//                         {page.title === 'Shipping Policy' && <Globe className="h-5 w-5" />}
//                         {page.title === 'Return Policy' && <HelpCircle className="h-5 w-5" />}
//                         {page.title}
//                       </CardTitle>
//                       <Badge variant={page.isActive ? "default" : "secondary"}>
//                         {page.isActive ? 'Active' : 'Inactive'}
//                       </Badge>
//                     </div>
//                     <div className="flex items-center gap-2">
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => handleTogglePageStatus(page.id)}
//                       >
//                         {page.isActive ? 'Deactivate' : 'Activate'}
//                       </Button>
//                       <Button
//                         variant="outline"
//                         size="sm"
//                         onClick={() => window.open(`/page/${page.id}`, '_blank')}
//                       >
//                         <Eye className="h-4 w-4" />
//                       </Button>
//                     </div>
//                   </div>
//                   <CardDescription>
//                     Last updated: {new Date(page.lastUpdated).toLocaleDateString()}
//                   </CardDescription>
//                 </CardHeader>
//                 <CardContent className="space-y-4">
//                     <div>
//                     <Label htmlFor={`meta-title-${page.id}`}>Meta Title</Label>
//                     <Input
//                       id={`meta-title-${page.id}`}
//                       value={page.metaTitle || ''}
//                       onChange={(e) => {
//                         const updatedPages = convertedPages.map(p => 
//                           p.id === page.id ? { ...p, metaTitle: e.target.value } : p
//                         );
//                         // Update the converted pages
//                         setConvertedPages(updatedPages);
//                       }}
//                       placeholder="Enter meta title"
//                     />
//                     </div>
//                     <div>
//                     <Label htmlFor={`meta-description-${page.id}`}>Meta Description</Label>
//                     <Textarea
//                       id={`meta-description-${page.id}`}
//                       value={page.metaDescription || ''}
//                       onChange={(e) => {
//                         const updatedPages = convertedPages.map(p => 
//                           p.id === page.id ? { ...p, metaDescription: e.target.value } : p
//                         );
//                         // Update the converted pages
//                         setConvertedPages(updatedPages);
//                       }}
//                       placeholder="Enter meta description"
//                       rows={2}
//                     />
//                     </div>
//                   <div>
//                     <Label htmlFor={`content-${page.id}`}>Content</Label>
//                     <Textarea
//                       id={`content-${page.id}`}
//                       value={page.content}
//                       onChange={(e) => {
//                         const updatedPages = convertedPages.map(p => 
//                           p.id === page.id ? { ...p, content: e.target.value } : p
//                         );
//                         // Update the converted pages
//                         setConvertedPages(updatedPages);
//                       }}
//                       placeholder="Enter page content (HTML supported)"
//                       rows={8}
//                       className="font-mono text-sm"
//                     />
//                     <p className="text-xs text-gray-500 mt-1">
//                       HTML tags are supported for rich formatting
//                     </p>
//                   </div>
//                   <Button 
//                     onClick={() => handleSaveCMS(page.id)} 
//                     disabled={loading}
//                     className="w-full"
//                   >
//                     <Save className="h-4 w-4 mr-2" />
//                     {loading ? 'Saving...' : `Save ${page.title}`}
//                   </Button>
//                 </CardContent>
//               </Card>
//             ))}
//           </div>
//         </TabsContent>

//         {/* Contact Information */}
//         <TabsContent value="contact" className="space-y-6">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Phone className="h-5 w-5" />
//                 Contact Information
//               </CardTitle>
//               <CardDescription>
//                 Update your business contact details and support information
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <Label htmlFor="phone">Phone Number</Label>
//                   <Input
//                     id="phone"
//                     value={localContactInfo.phone}
//                     onChange={(e) => setLocalContactInfo(prev => ({ ...prev, phone: e.target.value }))}
//                     placeholder="Enter phone number"
//                   />
//                 </div>
//                 <div>
//                   <Label htmlFor="email">Email Address</Label>
//                   <Input
//                     id="email"
//                     type="email"
//                     value={localContactInfo.email}
//                     onChange={(e) => setLocalContactInfo(prev => ({ ...prev, email: e.target.value }))}
//                     placeholder="Enter email address"
//                   />
//                     </div>
//                     <div>
//                   <Label htmlFor="supportEmail">Support Email</Label>
//                   <Input
//                     id="supportEmail"
//                     type="email"
//                     value={localContactInfo.supportEmail}
//                     onChange={(e) => setLocalContactInfo(prev => ({ ...prev, supportEmail: e.target.value }))}
//                     placeholder="Enter support email"
//                   />
//                     </div>
//                     <div>
//                   <Label htmlFor="workingHours">Working Hours</Label>
//                   <Input
//                     id="workingHours"
//                     value={localContactInfo.workingHours}
//                     onChange={(e) => setLocalContactInfo(prev => ({ ...prev, workingHours: e.target.value }))}
//                     placeholder="Enter working hours"
//                   />
//                     </div>
//                   </div>
//               <div>
//                 <Label htmlFor="address">Business Address</Label>
//                 <Textarea
//                   id="address"
//                   value={localContactInfo.address}
//                   onChange={(e) => setLocalContactInfo(prev => ({ ...prev, address: e.target.value }))}
//                   placeholder="Enter business address"
//                   rows={3}
//                 />
//               </div>
//               <Button onClick={handleSaveContact} disabled={loading} className="w-full">
//                 <Save className="h-4 w-4 mr-2" />
//                 {loading ? 'Saving...' : 'Save Contact Information'}
//               </Button>
//             </CardContent>
//           </Card>
//         </TabsContent>

//         {/* Social Media */}
//         <TabsContent value="social" className="space-y-6">
//           <Card>
//             <CardHeader>
//               <CardTitle className="flex items-center gap-2">
//                 <Globe className="h-5 w-5" />
//                 Social Media Links
//               </CardTitle>
//               <CardDescription>
//                 Manage your social media presence and links
//               </CardDescription>
//             </CardHeader>
//             <CardContent className="space-y-4">
//               <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//                 <div>
//                   <Label htmlFor="facebook" className="flex items-center gap-2">
//                     <Facebook className="h-4 w-4" />
//                     Facebook
//                   </Label>
//                   <Input
//                     id="facebook"
//                     value={socialMedia.facebook}
//                     onChange={(e) => setSocialMedia(prev => ({ ...prev, facebook: e.target.value }))}
//                     placeholder="https://facebook.com/yourpage"
//                   />
//                 </div>
//                 <div>
//                   <Label htmlFor="twitter" className="flex items-center gap-2">
//                     <Twitter className="h-4 w-4" />
//                     Twitter
//                   </Label>
//                   <Input
//                     id="twitter"
//                     value={socialMedia.twitter}
//                     onChange={(e) => setSocialMedia(prev => ({ ...prev, twitter: e.target.value }))}
//                     placeholder="https://twitter.com/yourpage"
//                   />
//                 </div>
//                     <div>
//                   <Label htmlFor="instagram" className="flex items-center gap-2">
//                     <Instagram className="h-4 w-4" />
//                     Instagram
//                   </Label>
//                   <Input
//                     id="instagram"
//                     value={socialMedia.instagram}
//                     onChange={(e) => setSocialMedia(prev => ({ ...prev, instagram: e.target.value }))}
//                     placeholder="https://instagram.com/yourpage"
//                   />
//                     </div>
//                     <div>
//                   <Label htmlFor="linkedin" className="flex items-center gap-2">
//                     <Linkedin className="h-4 w-4" />
//                     LinkedIn
//                   </Label>
//                   <Input
//                     id="linkedin"
//                     value={socialMedia.linkedin}
//                     onChange={(e) => setSocialMedia(prev => ({ ...prev, linkedin: e.target.value }))}
//                     placeholder="https://linkedin.com/company/yourcompany"
//                   />
//                     </div>
//                   <div>
//                   <Label htmlFor="youtube" className="flex items-center gap-2">
//                     <Youtube className="h-4 w-4" />
//                     YouTube
//                   </Label>
//                   <Input
//                     id="youtube"
//                     value={socialMedia.youtube}
//                     onChange={(e) => setSocialMedia(prev => ({ ...prev, youtube: e.target.value }))}
//                     placeholder="https://youtube.com/yourchannel"
//                   />
//                 </div>
//           </div>
//               <Button onClick={handleSaveSocial} disabled={loading} className="w-full">
//                 <Save className="h-4 w-4 mr-2" />
//                 {loading ? 'Saving...' : 'Save Social Media Links'}
//               </Button>
//             </CardContent>
//           </Card>
//         </TabsContent>
//       </Tabs>
//     </div>
//   );
// } 



import React, { useEffect, useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import apiService from '@/lib/api';
import { useToast } from '@/hooks/use-toast';

interface CmsPage {
  id: string | number;
  title: string;
  slug: string;
  content: string;
  type?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  excerpt?: string;
  featuredImage?: string;
  isActive?: boolean;
  sortOrder?: number;
  createdAt?: string;
  updatedAt?: string;
  description?: string;
  phone?: string;
  email?: string;
  address?: string;
}

const Settings: React.FC = () => {
  const [cmsPages, setCmsPages] = useState<CmsPage[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedPage, setSelectedPage] = useState<CmsPage | null>(null);
  const [editContent, setEditContent] = useState('');
  const [editLoading, setEditLoading] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editMetaTitle, setEditMetaTitle] = useState('');
  const [editMetaDescription, setEditMetaDescription] = useState('');
  const [editSortOrder, setEditSortOrder] = useState<number | ''>('');
  const [editStatus, setEditStatus] = useState<'active' | 'inactive'>('active');
  const [editType, setEditType] = useState('');
  const [editMetaKeywords, setEditMetaKeywords] = useState('');
  const [editExcerpt, setEditExcerpt] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editEmail, setEditEmail] = useState('');
  const [editAddress, setEditAddress] = useState('');
  const [editFeaturedImage, setEditFeaturedImage] = useState('');
  const [editIsActive, setEditIsActive] = useState(true);
  const { toast } = useToast();
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [pageToDelete, setPageToDelete] = useState<CmsPage | null>(null);

  useEffect(() => {
    fetchCmsPages();
  }, []);

  const fetchCmsPages = async () => {
    setLoading(true);
    try {
      const res = await apiService.get('/cms/pages');
      setCmsPages(res.data.pages || res.data || []);
    } catch (err) {
      setCmsPages([]);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (page: CmsPage) => {
    setEditLoading(true);
    setEditModalOpen(true);
    try {
      const res = await apiService.get(`/cms/pages/${page.id}`);
      const data = res.data.page || res.data;
      setSelectedPage(data);
      setEditContent(data.content || '');
      setEditMetaTitle(data.metaTitle || '');
      setEditMetaDescription(data.metaDescription || '');
      setEditSortOrder(data.sortOrder ?? '');
      setEditStatus(data.isActive ? 'active' : 'inactive');
      setEditType(data.type || '');
      setEditMetaKeywords(data.metaKeywords || '');
      if (data.type && data.type.toLowerCase().includes('contact')) {
        setEditPhone(data.phone || '');
        setEditEmail(data.email || '');
        setEditAddress(data.address || '');
        setEditExcerpt('');
      } else {
        setEditExcerpt(data.excerpt || '');
        setEditPhone('');
        setEditEmail('');
        setEditAddress('');
      }
      setEditFeaturedImage(data.featuredImage || '');
      setEditIsActive(data.isActive !== false);
    } catch (err) {
      setSelectedPage(page);
      setEditContent(page.content);
      setEditMetaTitle(page.metaTitle || '');
      setEditMetaDescription(page.metaDescription || '');
      setEditSortOrder(page.sortOrder ?? '');
      setEditStatus(page.isActive ? 'active' : 'inactive');
      setEditType(page.type || '');
      setEditMetaKeywords(page.metaKeywords || '');
      if (page.type && page.type.toLowerCase().includes('contact')) {
        setEditPhone(page.phone || '');
        setEditEmail(page.email || '');
        setEditAddress(page.address || '');
        setEditExcerpt('');
      } else {
        setEditExcerpt(page.excerpt || '');
        setEditPhone('');
        setEditEmail('');
        setEditAddress('');
      }
      setEditFeaturedImage(page.featuredImage || '');
      setEditIsActive(page.isActive !== false);
    } finally {
      setEditLoading(false);
    }
  };

  const handleSave = async () => {
    if (!selectedPage) return;
    setEditSubmitting(true);
    try {
      const payload: any = {
        metaTitle: editMetaTitle,
        metaDescription: editMetaDescription,
        metaKeywords: editMetaKeywords,
        sortOrder: editSortOrder,
        isActive: editIsActive,
        type: editType,
        featuredImage: editFeaturedImage,
        content: editContent,
      };
      if (editType && editType.toLowerCase().includes('contact')) {
        payload.phone = editPhone;
        payload.email = editEmail;
        payload.address = editAddress;
      } else {
        payload.excerpt = editExcerpt;
      }
      await apiService.patch(`/cms/pages/${selectedPage.id}`, payload);
      toast({ title: 'Success', description: 'CMS page updated successfully.' });
      setEditModalOpen(false);
      fetchCmsPages();
    } catch (error: any) {
      toast({ title: 'Error', description: error?.message || 'Failed to update CMS page.', variant: 'destructive' });
    } finally {
      setEditSubmitting(false);
    }
  };

  const handleDelete = (page: CmsPage) => {
    setPageToDelete(page);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!pageToDelete) return;
    try {
      await apiService.delete(`/cms/pages/${pageToDelete.id}`);
      toast({ title: 'Deleted', description: 'CMS page deleted successfully.' });
      setDeleteDialogOpen(false);
      setPageToDelete(null);
      fetchCmsPages();
    } catch (error: any) {
      toast({ title: 'Error', description: error?.message || 'Failed to delete CMS page.', variant: 'destructive' });
    }
  };

  return (
    <div className="pt-6 px-4 lg:px-6 max-w-3xl mx-auto w-full min-h-[calc(100vh-4rem)] space-y-6 bg-white">
      <h1 className="text-2xl font-bold text-pink-600 animate-fadeIn mb-6">Settings</h1>
      <Card className="mb-8 bg-white border border-gray-200 shadow-sm">
        <CardHeader>
          <CardTitle className="text-pink-500">CMS Pages</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div>Loading...</div>
          ) : (
            <div className="space-y-4">
              {cmsPages.length === 0 && <div>No CMS pages found.</div>}
              {cmsPages.map((page) => (
                <div key={page.id} className="flex items-center justify-between border-b py-2">
                  <div>
                    <div className="font-semibold">{page.title}</div>
                    <div className="text-xs text-gray-500">/{page.slug}</div>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => handleEdit(page)}>Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => handleDelete(page)}>Delete</Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={editModalOpen} onOpenChange={setEditModalOpen}>
        <DialogContent className="max-w-4xl w-full max-h-[90vh] overflow-y-auto rounded-2xl shadow-2xl border-0 bg-white p-0">
          <div className="px-8 pt-8 pb-4 border-b rounded-t-2xl bg-gradient-to-r from-pink-50 to-purple-50">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold text-gray-900">Edit CMS Page</DialogTitle>
            </DialogHeader>
          </div>
          <div className="px-8 py-6 min-h-[60vh] flex flex-col justify-center">
            {editLoading ? (
              <div>Loading...</div>
            ) : selectedPage ? (
              <form onSubmit={e => { e.preventDefault(); handleSave(); }} className="space-y-6">
                {/* Basic Info */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Basic Information</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Title</label>
                      <Input value={selectedPage.title} disabled className="bg-gray-100" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Slug</label>
                      <Input value={selectedPage.slug} disabled className="bg-gray-100" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Type</label>
                      <Input value={editType} onChange={e => setEditType(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Sort Order</label>
                      <Input type="number" value={editSortOrder} onChange={e => setEditSortOrder(e.target.value === '' ? '' : Number(e.target.value))} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Status</label>
                      <select className="w-full border rounded px-3 py-2" value={editIsActive ? 'active' : 'inactive'} onChange={e => setEditIsActive(e.target.value === 'active')}>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Featured Image URL</label>
                      <Input value={editFeaturedImage} onChange={e => setEditFeaturedImage(e.target.value)} placeholder="/images/about-us.jpg" />
                      {editFeaturedImage && <img src={editFeaturedImage} alt="Featured" className="mt-2 h-20 rounded border object-contain" />}
                    </div>
                  </div>
                </div>

                {/* SEO Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">SEO & Metadata</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Meta Title</label>
                      <Input value={editMetaTitle} onChange={e => setEditMetaTitle(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Meta Description</label>
                      <Textarea rows={2} value={editMetaDescription} onChange={e => setEditMetaDescription(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Meta Keywords</label>
                      <Input value={editMetaKeywords} onChange={e => setEditMetaKeywords(e.target.value)} />
                    </div>
                  </div>
                </div>

                {/* Content Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 border-b pb-2">Content</h3>
                  <div className="space-y-4 mt-4">
                    <div>
                      <label className="block text-sm font-medium mb-1">Content</label>
                      <Textarea rows={10} value={editContent} onChange={e => setEditContent(e.target.value)} />
                    </div>
                  </div>
                </div>

                {editType && editType.toLowerCase().includes('contact') ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium mb-1">Phone</label>
                      <Input value={editPhone} onChange={e => setEditPhone(e.target.value)} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium mb-1">Email</label>
                      <Input value={editEmail} onChange={e => setEditEmail(e.target.value)} />
                    </div>
                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-sm font-medium mb-1">Address</label>
                      <Textarea rows={2} value={editAddress} onChange={e => setEditAddress(e.target.value)} />
                    </div>
                  </>
                ) : (
                  <div>
                    <label className="block text-sm font-medium mb-1">Excerpt</label>
                    <Textarea rows={2} value={editExcerpt} onChange={e => setEditExcerpt(e.target.value)} />
                  </div>
                )}

                <div className="flex justify-end gap-2 pt-4 border-t mt-6">
                  <Button type="button" variant="outline" onClick={() => setEditModalOpen(false)} disabled={editSubmitting}>Cancel</Button>
                  <Button type="submit" disabled={editSubmitting}>{editSubmitting ? 'Saving...' : 'Save'}</Button>
                </div>
              </form>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Delete CMS Page</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            Are you sure you want to delete <span className="font-semibold">{pageToDelete?.title}</span>? This action cannot be undone.
          </div>
          <div className="flex justify-end gap-2 pt-4 border-t mt-6">
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>Cancel</Button>
            <Button variant="destructive" onClick={confirmDelete}>Delete</Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Settings; 