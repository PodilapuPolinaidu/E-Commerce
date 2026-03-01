import { useState, useEffect, useCallback } from 'react';
import { cmsService, CMSPage, CreateCMSPageData, UpdateCMSPageData, ContactInfo, SiteSettings, CMSStatistics } from '@/lib/cmsApi';
import { toast } from 'sonner';

interface UseCMSState {
  pages: CMSPage[];
  contactInfo: ContactInfo | null;
  siteSettings: SiteSettings | null;
  statistics: CMSStatistics | null;
  loading: boolean;
  error: string | null;
}

interface UseCMSReturn extends UseCMSState {
  // Page operations
  createPage: (data: CreateCMSPageData) => Promise<CMSPage | null>;
  updatePage: (id: string, data: UpdateCMSPageData) => Promise<CMSPage | null>;
  deletePage: (id: string) => Promise<boolean>;
  togglePageStatus: (id: string) => Promise<boolean>;
  refreshPages: () => Promise<void>;
  
  // Contact info operations
  updateContactInfo: (data: ContactInfo) => Promise<boolean>;
  refreshContactInfo: () => Promise<void>;
  
  // Site settings operations
  updateSiteSettings: (data: Partial<SiteSettings>) => Promise<boolean>;
  refreshSiteSettings: () => Promise<void>;
  
  // Statistics
  refreshStatistics: () => Promise<void>;
  
  // Utility functions
  getPageById: (id: string) => CMSPage | undefined;
  getPageBySlug: (slug: string) => CMSPage | undefined;
  getPagesByType: (type: string) => CMSPage[];
  getActivePages: () => CMSPage[];
}

export const useCMS = (): UseCMSReturn => {
  const [state, setState] = useState<UseCMSState>({
    pages: [],
    contactInfo: null,
    siteSettings: null,
    statistics: null,
    loading: false,
    error: null,
  });

  // Load initial data
  useEffect(() => {
    const loadInitialData = async () => {
      setState(prev => ({ ...prev, loading: true, error: null }));
      
      try {
        const [pages, contactInfo, siteSettings, statistics] = await Promise.allSettled([
          cmsService.getAllPages({ limit: 100 }),
          cmsService.getContactInfo(),
          cmsService.getSiteSettings(),
          cmsService.getStatistics(),
        ]);

        setState(prev => ({
          ...prev,
          pages: pages.status === 'fulfilled' ? (Array.isArray(pages.value) ? pages.value : pages.value.data || []) : [],
          contactInfo: contactInfo.status === 'fulfilled' ? contactInfo.value : null,
          siteSettings: siteSettings.status === 'fulfilled' ? siteSettings.value : null,
          statistics: statistics.status === 'fulfilled' ? statistics.value : null,
          loading: false,
        }));
      } catch (error) {
        console.error('Error loading CMS data:', error);
        setState(prev => ({
          ...prev,
          loading: false,
          error: 'Failed to load CMS data',
        }));
      }
    };

    loadInitialData();
  }, []);

  // Page operations
  const createPage = useCallback(async (data: CreateCMSPageData): Promise<CMSPage | null> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const newPage = await cmsService.createPage(data);
      
      setState(prev => ({
        ...prev,
        pages: [...prev.pages, newPage],
        loading: false,
      }));
      
      toast.success('Page created successfully!');
      return newPage;
    } catch (error) {
      console.error('Error creating page:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to create page');
      return null;
    }
  }, []);

  const updatePage = useCallback(async (id: string, data: UpdateCMSPageData): Promise<CMSPage | null> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const updatedPage = await cmsService.updatePage(id, data);
      
      setState(prev => ({
        ...prev,
        pages: prev.pages.map(page => page.id === id ? updatedPage : page),
        loading: false,
      }));
      
      toast.success('Page updated successfully!');
      return updatedPage;
    } catch (error) {
      console.error('Error updating page:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to update page');
      return null;
    }
  }, []);

  const deletePage = useCallback(async (id: string): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      await cmsService.deletePage(id);
      
      setState(prev => ({
        ...prev,
        pages: prev.pages.filter(page => page.id !== id),
        loading: false,
      }));
      
      toast.success('Page deleted successfully!');
      return true;
    } catch (error) {
      console.error('Error deleting page:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to delete page');
      return false;
    }
  }, []);

  const togglePageStatus = useCallback(async (id: string): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const updatedPage = await cmsService.togglePageStatus(id);
      
      setState(prev => ({
        ...prev,
        pages: prev.pages.map(page => page.id === id ? updatedPage : page),
        loading: false,
      }));
      
      toast.success(`Page ${updatedPage.isActive ? 'activated' : 'deactivated'} successfully!`);
      return true;
    } catch (error) {
      console.error('Error toggling page status:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to toggle page status');
      return false;
    }
  }, []);

  const refreshPages = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const response = await cmsService.getAllPages({ limit: 100 });
      
      setState(prev => ({
        ...prev,
        pages: Array.isArray(response) ? response : response.data || [],
        loading: false,
      }));
    } catch (error) {
      console.error('Error refreshing pages:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to refresh pages');
    }
  }, []);

  // Contact info operations
  const updateContactInfo = useCallback(async (data: ContactInfo): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const updatedContactInfo = await cmsService.updateContactInfo(data);
      
      setState(prev => ({
        ...prev,
        contactInfo: updatedContactInfo,
        loading: false,
      }));
      
      toast.success('Contact information updated successfully!');
      return true;
    } catch (error) {
      console.error('Error updating contact info:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to update contact information');
      return false;
    }
  }, []);

  const refreshContactInfo = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const contactInfo = await cmsService.getContactInfo();
      
      setState(prev => ({
        ...prev,
        contactInfo,
        loading: false,
      }));
    } catch (error) {
      console.error('Error refreshing contact info:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to refresh contact information');
    }
  }, []);

  // Site settings operations
  const updateSiteSettings = useCallback(async (data: Partial<SiteSettings>): Promise<boolean> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const updatedSettings = await cmsService.updateSiteSettings(data);
      
      setState(prev => ({
        ...prev,
        siteSettings: updatedSettings,
        loading: false,
      }));
      
      toast.success('Site settings updated successfully!');
      return true;
    } catch (error) {
      console.error('Error updating site settings:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to update site settings');
      return false;
    }
  }, []);

  const refreshSiteSettings = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const siteSettings = await cmsService.getSiteSettings();
      
      setState(prev => ({
        ...prev,
        siteSettings,
        loading: false,
      }));
    } catch (error) {
      console.error('Error refreshing site settings:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to refresh site settings');
    }
  }, []);

  // Statistics
  const refreshStatistics = useCallback(async (): Promise<void> => {
    try {
      setState(prev => ({ ...prev, loading: true }));
      const statistics = await cmsService.getStatistics();
      
      setState(prev => ({
        ...prev,
        statistics,
        loading: false,
      }));
    } catch (error) {
      console.error('Error refreshing statistics:', error);
      setState(prev => ({ ...prev, loading: false }));
      toast.error('Failed to refresh statistics');
    }
  }, []);

  // Utility functions
  const getPageById = useCallback((id: string): CMSPage | undefined => {
    return state.pages.find(page => page.id === id);
  }, [state.pages]);

  const getPageBySlug = useCallback((slug: string): CMSPage | undefined => {
    return state.pages.find(page => page.slug === slug);
  }, [state.pages]);

  const getPagesByType = useCallback((type: string): CMSPage[] => {
    return state.pages.filter(page => page.type === type);
  }, [state.pages]);

  const getActivePages = useCallback((): CMSPage[] => {
    return state.pages.filter(page => page.isActive);
  }, [state.pages]);

  return {
    ...state,
    createPage,
    updatePage,
    deletePage,
    togglePageStatus,
    refreshPages,
    updateContactInfo,
    refreshContactInfo,
    updateSiteSettings,
    refreshSiteSettings,
    refreshStatistics,
    getPageById,
    getPageBySlug,
    getPagesByType,
    getActivePages,
  };
}; 