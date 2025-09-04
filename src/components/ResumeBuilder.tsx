"use client";

import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";

// Types
interface ResumeSection {
  id: string;
  type: string;
  title: string;
  content: any;
  order: number;
}

interface ResumeTemplate {
  id: string;
  name: string;
  fontFamily: string;
  primaryColor: string;
  accentColor: string;
  spacing: 'compact' | 'readable';
}

interface ResumeData {
  id: string;
  sections: ResumeSection[];
  template: ResumeTemplate;
  lastModified: Date;
}

// Default templates
const DEFAULT_TEMPLATES: ResumeTemplate[] = [
  {
    id: 'modern',
    name: 'Modern',
    fontFamily: 'var(--font-sans)',
    primaryColor: '#0f1420',
    accentColor: '#10b981',
    spacing: 'readable'
  },
  {
    id: 'classic',
    name: 'Classic',
    fontFamily: 'var(--font-display)',
    primaryColor: '#374151',
    accentColor: '#2563eb',
    spacing: 'compact'
  },
  {
    id: 'creative',
    name: 'Creative',
    fontFamily: 'var(--font-display)',
    primaryColor: '#7c3aed',
    accentColor: '#f59e0b',
    spacing: 'readable'
  }
];

// Section type definitions
const SECTION_TYPES = [
  { id: 'header', name: 'Header', icon: '👤' },
  { id: 'summary', name: 'Summary', icon: '📝' },
  { id: 'experience', name: 'Experience', icon: '💼' },
  { id: 'education', name: 'Education', icon: '🎓' },
  { id: 'skills', name: 'Skills', icon: '⚡' },
  { id: 'projects', name: 'Projects', icon: '🚀' },
  { id: 'certifications', name: 'Certifications', icon: '📜' },
  { id: 'custom', name: 'Custom Text', icon: '📄' },
  { id: 'bullets', name: 'Bullet List', icon: '•' },
  { id: 'two-column', name: 'Two Column', icon: '📊' },
  { id: 'cover-letter', name: 'Cover Letter', icon: '✉️' }
];

export default function ResumeBuilder() {
  const [resumeData, setResumeData] = useState<ResumeData>({
    id: 'default',
    sections: [],
    template: DEFAULT_TEMPLATES[0],
    lastModified: new Date()
  });

  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [draggedSection, setDraggedSection] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiPrompt, setAiPrompt] = useState('');
  const [generatedVariants, setGeneratedVariants] = useState<string[]>([]);
  const [showAiDialog, setShowAiDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportFormat, setExportFormat] = useState<'pdf' | 'docx'>('pdf');
  const [isMobile, setIsMobile] = useState(false);
  const [showInspector, setShowInspector] = useState(false);
  const [undoStack, setUndoStack] = useState<ResumeData[]>([]);
  const [redoStack, setRedoStack] = useState<ResumeData[]>([]);
  
  const saveTimeoutRef = useRef<NodeJS.Timeout>();

  // Check mobile viewport
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Auto-save to localStorage
  useEffect(() => {
    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }
    
    saveTimeoutRef.current = setTimeout(() => {
      localStorage.setItem('resume-data', JSON.stringify(resumeData));
      toast.success('Resume auto-saved');
    }, 3000);

    return () => {
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [resumeData]);

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('resume-data');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setResumeData({
          ...parsed,
          lastModified: new Date(parsed.lastModified)
        });
      } catch (error) {
        console.error('Failed to load saved resume:', error);
      }
    }
  }, []);

  // Add to undo stack
  const addToUndoStack = useCallback((data: ResumeData) => {
    setUndoStack(prev => [...prev.slice(-9), data]);
    setRedoStack([]);
  }, []);

  // Undo/Redo functions
  const undo = useCallback(() => {
    if (undoStack.length > 0) {
      const previous = undoStack[undoStack.length - 1];
      setRedoStack(prev => [resumeData, ...prev]);
      setUndoStack(prev => prev.slice(0, -1));
      setResumeData(previous);
    }
  }, [undoStack, resumeData]);

  const redo = useCallback(() => {
    if (redoStack.length > 0) {
      const next = redoStack[0];
      setUndoStack(prev => [...prev, resumeData]);
      setRedoStack(prev => prev.slice(1));
      setResumeData(next);
    }
  }, [redoStack, resumeData]);

  // Add section
  const addSection = useCallback((type: string) => {
    addToUndoStack(resumeData);
    
    const newSection: ResumeSection = {
      id: `${type}-${Date.now()}`,
      type,
      title: SECTION_TYPES.find(t => t.id === type)?.name || 'New Section',
      content: getDefaultContent(type),
      order: resumeData.sections.length
    };

    setResumeData(prev => ({
      ...prev,
      sections: [...prev.sections, newSection],
      lastModified: new Date()
    }));

    setSelectedSectionId(newSection.id);
    if (isMobile) {
      setShowInspector(true);
    }
  }, [resumeData, addToUndoStack, isMobile]);

  // Remove section
  const removeSection = useCallback((sectionId: string) => {
    addToUndoStack(resumeData);
    
    setResumeData(prev => ({
      ...prev,
      sections: prev.sections.filter(s => s.id !== sectionId),
      lastModified: new Date()
    }));

    if (selectedSectionId === sectionId) {
      setSelectedSectionId(null);
    }
  }, [resumeData, selectedSectionId, addToUndoStack]);

  // Update section content
  const updateSection = useCallback((sectionId: string, updates: Partial<ResumeSection>) => {
    setResumeData(prev => ({
      ...prev,
      sections: prev.sections.map(section =>
        section.id === sectionId ? { ...section, ...updates } : section
      ),
      lastModified: new Date()
    }));
  }, []);

  // Reorder sections
  const reorderSections = useCallback((dragIndex: number, dropIndex: number) => {
    addToUndoStack(resumeData);
    
    setResumeData(prev => {
      const newSections = [...prev.sections];
      const [removed] = newSections.splice(dragIndex, 1);
      newSections.splice(dropIndex, 0, removed);
      
      return {
        ...prev,
        sections: newSections.map((section, index) => ({ ...section, order: index })),
        lastModified: new Date()
      };
    });
  }, [resumeData, addToUndoStack]);

  // Apply template
  const applyTemplate = useCallback((template: ResumeTemplate) => {
    addToUndoStack(resumeData);
    
    setResumeData(prev => ({
      ...prev,
      template,
      lastModified: new Date()
    }));
    
    toast.success(`Applied ${template.name} template`);
  }, [resumeData, addToUndoStack]);

  // AI generation (mock implementation)
  const generateAIContent = useCallback(async (prompt: string, sectionType: string) => {
    setIsGenerating(true);
    
    try {
      // Simulate AI API call
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const variants = [
        `Generated content for ${sectionType} based on: ${prompt}`,
        `Alternative version for ${sectionType}: ${prompt}`,
        `Creative take on ${sectionType}: ${prompt}`
      ];
      
      setGeneratedVariants(variants);
      setShowAiDialog(true);
      toast.success('AI content generated successfully');
    } catch (error) {
      toast.error('Failed to generate AI content');
    } finally {
      setIsGenerating(false);
    }
  }, []);

  // Export functions
  const exportResume = useCallback(async (format: 'pdf' | 'docx') => {
    setIsExporting(true);
    toast.info(`Starting ${format.toUpperCase()} export...`);
    
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      // Create download link
      const blob = new Blob([`Mock ${format} content`], { 
        type: format === 'pdf' ? 'application/pdf' : 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `resume.${format}`;
      a.click();
      URL.revokeObjectURL(url);
      
      toast.success(`Resume exported as ${format.toUpperCase()}`);
    } catch (error) {
      toast.error(`Failed to export ${format.toUpperCase()}`);
    } finally {
      setIsExporting(false);
    }
  }, []);

  // Copy resume data to clipboard
  const copyResumeData = useCallback(() => {
    const dataString = JSON.stringify(resumeData, null, 2);
    navigator.clipboard.writeText(dataString);
    toast.success('Resume data copied to clipboard');
  }, [resumeData]);

  // Get selected section
  const selectedSection = useMemo(() => {
    return resumeData.sections.find(s => s.id === selectedSectionId);
  }, [resumeData.sections, selectedSectionId]);

  // Render section content
  const renderSectionContent = useCallback((section: ResumeSection) => {
    const style = {
      fontFamily: resumeData.template.fontFamily,
      color: resumeData.template.primaryColor,
      lineHeight: resumeData.template.spacing === 'compact' ? 1.4 : 1.6
    };

    switch (section.type) {
      case 'header':
        return (
          <div style={style} className="text-center">
            <h1 className="text-3xl font-bold mb-2">{section.content.name || 'Your Name'}</h1>
            <p className="text-lg text-muted-foreground">{section.content.title || 'Your Title'}</p>
            <p className="text-sm mt-2">
              {section.content.email} | {section.content.phone} | {section.content.location}
            </p>
          </div>
        );
      
      case 'summary':
        return (
          <div style={style}>
            <h2 className="text-xl font-semibold mb-3" style={{ color: resumeData.template.accentColor }}>
              {section.title}
            </h2>
            <p className="text-sm leading-relaxed">{section.content.text || 'Add your professional summary here...'}</p>
          </div>
        );
      
      case 'experience':
        return (
          <div style={style}>
            <h2 className="text-xl font-semibold mb-3" style={{ color: resumeData.template.accentColor }}>
              {section.title}
            </h2>
            {section.content.items?.map((item: any, index: number) => (
              <div key={index} className="mb-4 last:mb-0">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-medium">{item.position || 'Position'}</h3>
                  <span className="text-sm text-muted-foreground">{item.dates || 'Dates'}</span>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{item.company || 'Company'}</p>
                <ul className="text-sm space-y-1">
                  {item.bullets?.map((bullet: string, bulletIndex: number) => (
                    <li key={bulletIndex}>• {bullet}</li>
                  )) || <li>• Add accomplishment bullets</li>}
                </ul>
              </div>
            )) || <p className="text-sm text-muted-foreground">Add your work experience...</p>}
          </div>
        );
      
      default:
        return (
          <div style={style}>
            <h2 className="text-xl font-semibold mb-3" style={{ color: resumeData.template.accentColor }}>
              {section.title}
            </h2>
            <p className="text-sm text-muted-foreground">Section content will appear here...</p>
          </div>
        );
    }
  }, [resumeData.template]);

  // Get default content for section type
  function getDefaultContent(type: string) {
    switch (type) {
      case 'header':
        return { name: '', title: '', email: '', phone: '', location: '' };
      case 'summary':
        return { text: '' };
      case 'experience':
        return { items: [] };
      case 'education':
        return { items: [] };
      case 'skills':
        return { categories: [] };
      default:
        return { text: '' };
    }
  }

  // Handle drag start
  const handleDragStart = useCallback((e: React.DragEvent, sectionId: string, index: number) => {
    setDraggedSection(sectionId);
    e.dataTransfer.setData('text/plain', `${index}`);
    e.dataTransfer.effectAllowed = 'move';
  }, []);

  // Handle drag over
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  // Handle drop
  const handleDrop = useCallback((e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (dragIndex !== dropIndex) {
      reorderSections(dragIndex, dropIndex);
    }
    
    setDraggedSection(null);
  }, [reorderSections]);

  return (
    <div className="min-h-screen bg-background">
      {/* Keyboard shortcuts */}
      <div className="sr-only">
        <kbd>Ctrl+Z</kbd> to undo, <kbd>Ctrl+Y</kbd> to redo, <kbd>Ctrl+S</kbd> to save
      </div>

      {/* Desktop Layout */}
      {!isMobile ? (
        <div className="flex h-screen">
          {/* Left Palette */}
          <div className="w-80 border-r bg-card p-6 overflow-y-auto">
            <div className="space-y-6">
              {/* Templates */}
              <div>
                <h3 className="font-semibold mb-3">Templates</h3>
                <div className="grid grid-cols-1 gap-2">
                  {DEFAULT_TEMPLATES.map((template) => (
                    <Button
                      key={template.id}
                      variant={resumeData.template.id === template.id ? "default" : "outline"}
                      size="sm"
                      onClick={() => applyTemplate(template)}
                      className="justify-start"
                    >
                      {template.name}
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Section Types */}
              <div>
                <h3 className="font-semibold mb-3">Add Sections</h3>
                <div className="grid grid-cols-1 gap-2">
                  {SECTION_TYPES.map((type) => (
                    <Button
                      key={type.id}
                      variant="outline"
                      size="sm"
                      onClick={() => addSection(type.id)}
                      className="justify-start"
                    >
                      <span className="mr-2">{type.icon}</span>
                      {type.name}
                    </Button>
                  ))}
                </div>
              </div>

              <Separator />

              {/* Actions */}
              <div className="space-y-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportResume('pdf')}
                  disabled={isExporting}
                  className="w-full justify-start"
                >
                  {isExporting ? 'Exporting...' : 'Export PDF'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportResume('docx')}
                  disabled={isExporting}
                  className="w-full justify-start"
                >
                  Export DOCX
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={copyResumeData}
                  className="w-full justify-start"
                >
                  Copy Data
                </Button>
              </div>

              {/* Undo/Redo */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={undo}
                  disabled={undoStack.length === 0}
                  className="flex-1"
                >
                  Undo
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={redo}
                  disabled={redoStack.length === 0}
                  className="flex-1"
                >
                  Redo
                </Button>
              </div>
            </div>
          </div>

          {/* Center Canvas */}
          <div className="flex-1 p-6 overflow-y-auto bg-muted/50">
            <div className="max-w-2xl mx-auto">
              <Card className="min-h-[11in] bg-white shadow-lg">
                <CardContent className="p-8 space-y-6">
                  {resumeData.sections.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-muted-foreground mb-4">
                        Your resume is empty. Add sections from the left panel to get started.
                      </p>
                    </div>
                  ) : (
                    resumeData.sections
                      .sort((a, b) => a.order - b.order)
                      .map((section, index) => (
                        <div
                          key={section.id}
                          draggable
                          onDragStart={(e) => handleDragStart(e, section.id, index)}
                          onDragOver={handleDragOver}
                          onDrop={(e) => handleDrop(e, index)}
                          onClick={() => setSelectedSectionId(section.id)}
                          className={`
                            cursor-pointer border-2 rounded-lg p-4 transition-all
                            ${selectedSectionId === section.id 
                              ? 'border-primary shadow-md' 
                              : 'border-transparent hover:border-border'
                            }
                            ${draggedSection === section.id ? 'opacity-50' : ''}
                          `}
                          role="button"
                          tabIndex={0}
                          aria-label={`Edit ${section.title} section`}
                        >
                          <div className="flex justify-between items-start mb-2">
                            <Badge variant="outline" className="text-xs">
                              {section.type}
                            </Badge>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                removeSection(section.id);
                              }}
                              className="h-6 w-6 p-0 text-muted-foreground hover:text-destructive"
                            >
                              ×
                            </Button>
                          </div>
                          {renderSectionContent(section)}
                        </div>
                      ))
                  )}
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Right Inspector */}
          <div className="w-96 border-l bg-card p-6 overflow-y-auto">
            {selectedSection ? (
              <SectionInspector
                section={selectedSection}
                onUpdate={updateSection}
                onGenerateAI={generateAIContent}
                isGenerating={isGenerating}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-muted-foreground">
                  Select a section to edit its content
                </p>
              </div>
            )}
          </div>
        </div>
      ) : (
        /* Mobile Layout */
        <div className="min-h-screen flex flex-col">
          {/* Mobile Header */}
          <div className="border-b bg-card p-4">
            <div className="flex items-center justify-between">
              <h1 className="font-semibold">Resume Builder</h1>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowInspector(!showInspector)}
                >
                  {showInspector ? 'Canvas' : 'Edit'}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => exportResume('pdf')}
                  disabled={isExporting}
                >
                  Export
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Palette (Collapsible) */}
          <div className="border-b bg-card p-4">
            <details className="group">
              <summary className="cursor-pointer font-medium mb-2">Add Sections</summary>
              <div className="grid grid-cols-3 gap-2 mt-2">
                {SECTION_TYPES.slice(0, 6).map((type) => (
                  <Button
                    key={type.id}
                    variant="outline"
                    size="sm"
                    onClick={() => addSection(type.id)}
                    className="text-xs"
                  >
                    {type.icon}
                  </Button>
                ))}
              </div>
            </details>
          </div>

          {/* Mobile Canvas/Inspector */}
          <div className="flex-1 overflow-hidden">
            {showInspector && selectedSection ? (
              <div className="h-full overflow-y-auto p-4">
                <SectionInspector
                  section={selectedSection}
                  onUpdate={updateSection}
                  onGenerateAI={generateAIContent}
                  isGenerating={isGenerating}
                />
              </div>
            ) : (
              <div className="h-full overflow-y-auto p-4">
                <Card className="bg-white shadow-lg">
                  <CardContent className="p-6 space-y-4">
                    {resumeData.sections.length === 0 ? (
                      <div className="text-center py-8">
                        <p className="text-muted-foreground mb-4">
                          Add sections to get started
                        </p>
                      </div>
                    ) : (
                      resumeData.sections
                        .sort((a, b) => a.order - b.order)
                        .map((section) => (
                          <div
                            key={section.id}
                            onClick={() => {
                              setSelectedSectionId(section.id);
                              setShowInspector(true);
                            }}
                            className={`
                              cursor-pointer border-2 rounded-lg p-3 transition-all
                              ${selectedSectionId === section.id 
                                ? 'border-primary' 
                                : 'border-transparent hover:border-border'
                              }
                            `}
                          >
                            {renderSectionContent(section)}
                          </div>
                        ))
                    )}
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      )}

      {/* AI Generation Dialog */}
      <Dialog open={showAiDialog} onOpenChange={setShowAiDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>AI Generated Content</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            {generatedVariants.map((variant, index) => (
              <Card key={index} className="p-4">
                <p className="text-sm mb-3">{variant}</p>
                <Button
                  size="sm"
                  onClick={() => {
                    if (selectedSection) {
                      updateSection(selectedSection.id, {
                        content: { ...selectedSection.content, text: variant }
                      });
                    }
                    setShowAiDialog(false);
                  }}
                >
                  Use This Version
                </Button>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Section Inspector Component
interface SectionInspectorProps {
  section: ResumeSection;
  onUpdate: (sectionId: string, updates: Partial<ResumeSection>) => void;
  onGenerateAI: (prompt: string, sectionType: string) => void;
  isGenerating: boolean;
}

function SectionInspector({ section, onUpdate, onGenerateAI, isGenerating }: SectionInspectorProps) {
  const [aiPrompt, setAiPrompt] = useState('');

  const handleContentUpdate = useCallback((field: string, value: any) => {
    onUpdate(section.id, {
      content: { ...section.content, [field]: value }
    });
  }, [section, onUpdate]);

  const handleTitleUpdate = useCallback((value: string) => {
    onUpdate(section.id, { title: value });
  }, [section.id, onUpdate]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-semibold mb-4">Edit {section.type}</h2>
        
        {/* Title */}
        <div className="space-y-2">
          <Label htmlFor="section-title">Section Title</Label>
          <Input
            id="section-title"
            value={section.title}
            onChange={(e) => handleTitleUpdate(e.target.value)}
          />
        </div>
      </div>

      <Separator />

      {/* Content based on section type */}
      {section.type === 'header' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input
              id="name"
              value={section.content.name || ''}
              onChange={(e) => handleContentUpdate('name', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="job-title">Job Title</Label>
            <Input
              id="job-title"
              value={section.content.title || ''}
              onChange={(e) => handleContentUpdate('title', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              type="email"
              value={section.content.email || ''}
              onChange={(e) => handleContentUpdate('email', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              value={section.content.phone || ''}
              onChange={(e) => handleContentUpdate('phone', e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="location">Location</Label>
            <Input
              id="location"
              value={section.content.location || ''}
              onChange={(e) => handleContentUpdate('location', e.target.value)}
            />
          </div>
        </div>
      )}

      {section.type === 'summary' && (
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="summary-text">Summary</Label>
            <Textarea
              id="summary-text"
              value={section.content.text || ''}
              onChange={(e) => handleContentUpdate('text', e.target.value)}
              rows={4}
              placeholder="Write a compelling professional summary..."
            />
          </div>
        </div>
      )}

      {section.type === 'experience' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            Experience items will be editable in a future update
          </p>
        </div>
      )}

      <Separator />

      {/* AI Assistant */}
      <div className="space-y-4">
        <h3 className="font-medium">AI Assistant</h3>
        <div className="space-y-2">
          <Label htmlFor="ai-prompt">Describe what you want to generate</Label>
          <Textarea
            id="ai-prompt"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="E.g., 'Software engineer with 5 years React experience'"
            rows={2}
          />
        </div>
        <Button
          onClick={() => onGenerateAI(aiPrompt, section.type)}
          disabled={isGenerating || !aiPrompt.trim()}
          size="sm"
          className="w-full"
        >
          {isGenerating ? 'Generating...' : 'Generate with AI'}
        </Button>
      </div>
    </div>
  );
}