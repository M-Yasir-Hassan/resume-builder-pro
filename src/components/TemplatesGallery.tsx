"use client";

import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Grid3x3, LayoutTemplate, Grid2x2X, Columns2 } from 'lucide-react';
import { toast } from 'sonner';

interface Template {
  id: string;
  name: string;
  audience: string;
  tagline: string;
  industry: string;
  style: 'modern' | 'classic';
  layout: 'single-column' | 'two-column';
  featured: boolean;
  createdAt: string;
  thumbnail: string;
  preview: {
    sections: Array<{
      title: string;
      content: string[];
    }>;
  };
}

// Sample templates data
const sampleTemplates: Template[] = [
  {
    id: 'modern-tech',
    name: 'Modern Tech',
    audience: 'Software Engineer',
    tagline: 'ATS-friendly',
    industry: 'Technology',
    style: 'modern',
    layout: 'single-column',
    featured: true,
    createdAt: '2024-01-15',
    thumbnail: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    preview: {
      sections: [
        {
          title: 'Professional Summary',
          content: ['Experienced software engineer with 5+ years developing scalable web applications.']
        },
        {
          title: 'Technical Skills',
          content: ['JavaScript, TypeScript, React, Node.js, Python, AWS, Docker']
        },
        {
          title: 'Experience',
          content: ['Senior Software Engineer | TechCorp | 2022-Present', 'Full Stack Developer | StartupXYZ | 2019-2022']
        }
      ]
    }
  },
  {
    id: 'creative-design',
    name: 'Creative Design',
    audience: 'UI/UX Designer',
    tagline: 'Portfolio-focused',
    industry: 'Design',
    style: 'modern',
    layout: 'two-column',
    featured: true,
    createdAt: '2024-01-10',
    thumbnail: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    preview: {
      sections: [
        {
          title: 'Creative Vision',
          content: ['Passionate designer creating user-centered digital experiences that delight and convert.']
        },
        {
          title: 'Design Skills',
          content: ['Figma, Adobe Creative Suite, Sketch, Principle, HTML/CSS, Design Systems']
        },
        {
          title: 'Portfolio Highlights',
          content: ['Mobile App Redesign - 40% increase in user engagement', 'E-commerce Platform - Improved conversion by 25%']
        }
      ]
    }
  },
  {
    id: 'executive-classic',
    name: 'Executive Classic',
    audience: 'Executive',
    tagline: 'Leadership-focused',
    industry: 'Business',
    style: 'classic',
    layout: 'single-column',
    featured: false,
    createdAt: '2024-01-08',
    thumbnail: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    preview: {
      sections: [
        {
          title: 'Executive Summary',
          content: ['Strategic leader with 15+ years driving organizational growth and operational excellence.']
        },
        {
          title: 'Core Competencies',
          content: ['Strategic Planning, Team Leadership, P&L Management, Digital Transformation']
        },
        {
          title: 'Professional Experience',
          content: ['Chief Operating Officer | GlobalCorp | 2020-Present', 'VP of Operations | MegaCorp | 2015-2020']
        }
      ]
    }
  },
  {
    id: 'product-manager',
    name: 'Product Focus',
    audience: 'Product Manager',
    tagline: 'Metrics-driven',
    industry: 'Technology',
    style: 'modern',
    layout: 'two-column',
    featured: true,
    createdAt: '2024-01-12',
    thumbnail: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    preview: {
      sections: [
        {
          title: 'Product Leadership',
          content: ['Data-driven product manager with expertise in user research and growth optimization.']
        },
        {
          title: 'Product Skills',
          content: ['Product Strategy, User Research, A/B Testing, Analytics, Roadmap Planning']
        },
        {
          title: 'Key Achievements',
          content: ['Launched 3 major features resulting in 50% user growth', 'Led cross-functional team of 12 engineers and designers']
        }
      ]
    }
  },
  {
    id: 'consulting-pro',
    name: 'Consulting Pro',
    audience: 'Management Consultant',
    tagline: 'Case study ready',
    industry: 'Consulting',
    style: 'classic',
    layout: 'single-column',
    featured: false,
    createdAt: '2024-01-05',
    thumbnail: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
    preview: {
      sections: [
        {
          title: 'Consulting Profile',
          content: ['Results-oriented consultant specializing in operational efficiency and strategic transformation.']
        },
        {
          title: 'Consulting Expertise',
          content: ['Strategic Planning, Process Optimization, Change Management, Financial Modeling']
        },
        {
          title: 'Client Impact',
          content: ['McKinsey & Company | Consultant | 2021-Present', 'Delivered $2M in cost savings for Fortune 500 client']
        }
      ]
    }
  },
  {
    id: 'marketing-creative',
    name: 'Marketing Edge',
    audience: 'Marketing Manager',
    tagline: 'Campaign-focused',
    industry: 'Marketing',
    style: 'modern',
    layout: 'two-column',
    featured: false,
    createdAt: '2024-01-03',
    thumbnail: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
    preview: {
      sections: [
        {
          title: 'Marketing Excellence',
          content: ['Creative marketing professional with expertise in digital campaigns and brand strategy.']
        },
        {
          title: 'Marketing Skills',
          content: ['Digital Marketing, Content Strategy, SEO/SEM, Social Media, Marketing Automation']
        },
        {
          title: 'Campaign Results',
          content: ['Increased brand awareness by 60% through integrated campaigns', 'Generated 200% ROI on digital advertising spend']
        }
      ]
    }
  }
];

interface TemplatesGalleryProps {
  onTemplateSelect?: (templateId: string) => void;
  className?: string;
}

export default function TemplatesGallery({ onTemplateSelect, className = '' }: TemplatesGalleryProps) {
  const [templates] = useState<Template[]>(sampleTemplates);
  const [filteredTemplates, setFilteredTemplates] = useState<Template[]>(sampleTemplates);
  const [selectedTemplate, setSelectedTemplate] = useState<Template | null>(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  
  // Filters
  const [industryFilter, setIndustryFilter] = useState<string>('all');
  const [styleFilter, setStyleFilter] = useState<string>('all');
  const [layoutFilter, setLayoutFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('featured');

  // Apply filters and sorting
  const applyFilters = useCallback(() => {
    let filtered = [...templates];

    if (industryFilter !== 'all') {
      filtered = filtered.filter(template => template.industry.toLowerCase() === industryFilter);
    }

    if (styleFilter !== 'all') {
      filtered = filtered.filter(template => template.style === styleFilter);
    }

    if (layoutFilter !== 'all') {
      filtered = filtered.filter(template => template.layout === layoutFilter);
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'featured':
          if (a.featured && !b.featured) return -1;
          if (!a.featured && b.featured) return 1;
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'newest':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        case 'name':
          return a.name.localeCompare(b.name);
        default:
          return 0;
      }
    });

    setFilteredTemplates(filtered);
  }, [templates, industryFilter, styleFilter, layoutFilter, sortBy]);

  // Apply filters whenever dependencies change
  useState(() => {
    applyFilters();
  });

  const handleUseTemplate = useCallback((template: Template) => {
    if (onTemplateSelect) {
      onTemplateSelect(template.id);
    } else {
      // Standalone behavior - show success toast
      toast.success(`Applied "${template.name}" template successfully!`, {
        description: `Template optimized for ${template.audience}`
      });
    }
  }, [onTemplateSelect]);

  const handlePreview = useCallback((template: Template) => {
    setSelectedTemplate(template);
    setPreviewOpen(true);
  }, []);

  const handleDuplicate = useCallback((template: Template) => {
    toast.success(`Duplicated "${template.name}" template`, {
      description: 'Template saved to your library for customization'
    });
  }, []);

  const getLayoutIcon = (layout: string) => {
    return layout === 'two-column' ? Columns2 : Grid2x2X;
  };

  const getStyleBadgeColor = (style: string) => {
    return style === 'modern' ? 'bg-blue-100 text-blue-800' : 'bg-amber-100 text-amber-800';
  };

  return (
    <div className={`w-full ${className}`}>
      {/* Filters and Sort Bar */}
      <div className="mb-8 space-y-4">
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-2">
            <LayoutTemplate className="w-5 h-5 text-muted-foreground" />
            <h2 className="text-xl font-semibold">Browse Templates</h2>
          </div>
          
          <div className="flex flex-wrap gap-3">
            <Select value={industryFilter} onValueChange={setIndustryFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Industry" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Industries</SelectItem>
                <SelectItem value="technology">Technology</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="business">Business</SelectItem>
                <SelectItem value="consulting">Consulting</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
              </SelectContent>
            </Select>

            <Select value={styleFilter} onValueChange={setStyleFilter}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Styles</SelectItem>
                <SelectItem value="modern">Modern</SelectItem>
                <SelectItem value="classic">Classic</SelectItem>
              </SelectContent>
            </Select>

            <Select value={layoutFilter} onValueChange={setLayoutFilter}>
              <SelectTrigger className="w-[140px]">
                <SelectValue placeholder="Layout" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Layouts</SelectItem>
                <SelectItem value="single-column">Single Column</SelectItem>
                <SelectItem value="two-column">Two Column</SelectItem>
              </SelectContent>
            </Select>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="featured">Featured</SelectItem>
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="name">Name</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="text-sm text-muted-foreground">
          {filteredTemplates.length} template{filteredTemplates.length !== 1 ? 's' : ''} found
        </div>
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <AnimatePresence>
          {filteredTemplates.map((template) => {
            const LayoutIcon = getLayoutIcon(template.layout);
            
            return (
              <motion.div
                key={template.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="group"
              >
                <div className="bg-card rounded-xl border border-border overflow-hidden hover:shadow-lg transition-all duration-200 hover:border-ring/20">
                  {/* Template Thumbnail */}
                  <div 
                    className="h-48 relative overflow-hidden cursor-pointer"
                    onClick={() => handlePreview(template)}
                    role="button"
                    tabIndex={0}
                    aria-label={`Preview ${template.name} template`}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handlePreview(template);
                      }
                    }}
                  >
                    <div 
                      className="w-full h-full"
                      style={{ background: template.thumbnail }}
                    >
                      <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors duration-200" />
                      <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                        <Button variant="secondary" size="sm" className="backdrop-blur-sm">
                          Preview Template
                        </Button>
                      </div>
                    </div>
                    
                    {template.featured && (
                      <Badge className="absolute top-3 left-3 bg-primary text-primary-foreground">
                        Featured
                      </Badge>
                    )}
                    
                    <div className="absolute top-3 right-3 flex gap-2">
                      <Badge variant="outline" className={getStyleBadgeColor(template.style)}>
                        {template.style}
                      </Badge>
                      <Badge variant="outline" className="bg-background/90 backdrop-blur-sm">
                        <LayoutIcon className="w-3 h-3 mr-1" />
                        {template.layout === 'two-column' ? '2 Col' : '1 Col'}
                      </Badge>
                    </div>
                  </div>

                  {/* Template Info */}
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg">{template.name}</h3>
                      <p className="text-sm text-muted-foreground">{template.audience}</p>
                      <p className="text-xs text-muted-foreground mt-1">{template.tagline}</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2">
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleUseTemplate(template)}
                      >
                        Use Template
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handlePreview(template)}
                      >
                        Preview
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleDuplicate(template)}
                      >
                        Duplicate
                      </Button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Empty State */}
      {filteredTemplates.length === 0 && (
        <div className="text-center py-12">
          <Grid3x3 className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No templates found</h3>
          <p className="text-muted-foreground mb-4">Try adjusting your filters to see more templates.</p>
          <Button 
            variant="outline" 
            onClick={() => {
              setIndustryFilter('all');
              setStyleFilter('all');
              setLayoutFilter('all');
            }}
          >
            Clear Filters
          </Button>
        </div>
      )}

      {/* Preview Modal */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-3">
              <span>{selectedTemplate?.name} Template</span>
              <Badge variant="outline">{selectedTemplate?.audience}</Badge>
              <Badge variant="outline" className={selectedTemplate ? getStyleBadgeColor(selectedTemplate.style) : ''}>
                {selectedTemplate?.style}
              </Badge>
            </DialogTitle>
          </DialogHeader>
          
          <div className="flex-1 overflow-auto">
            {selectedTemplate && (
              <div className="bg-white rounded-lg border p-8 space-y-6 max-w-2xl mx-auto">
                <div className="text-center border-b pb-6">
                  <h1 className="text-2xl font-bold text-gray-900">John Doe</h1>
                  <p className="text-gray-600 mt-1">{selectedTemplate.audience}</p>
                  <p className="text-sm text-gray-500 mt-1">john.doe@email.com • (555) 123-4567</p>
                </div>
                
                {selectedTemplate.preview.sections.map((section, index) => (
                  <div key={index} className="space-y-2">
                    <h3 className="text-lg font-semibold text-gray-900 border-b border-gray-200 pb-1">
                      {section.title}
                    </h3>
                    <div className="space-y-1">
                      {section.content.map((item, itemIndex) => (
                        <p key={itemIndex} className="text-gray-700 text-sm">
                          {item}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          
          <div className="flex gap-3 pt-4 border-t">
            <Button 
              className="flex-1"
              onClick={() => {
                if (selectedTemplate) {
                  handleUseTemplate(selectedTemplate);
                  setPreviewOpen(false);
                }
              }}
            >
              Use This Template
            </Button>
            <Button 
              variant="outline"
              onClick={() => {
                if (selectedTemplate) {
                  handleDuplicate(selectedTemplate);
                }
              }}
            >
              Duplicate
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}