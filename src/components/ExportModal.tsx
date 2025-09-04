"use client";

import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { FileOutput, CloudDownload, Share2, File, ImageDown } from 'lucide-react';
import { toast } from 'sonner';

interface ExportSettings {
  format: 'pdf' | 'docx';
  paperSize: 'a4' | 'letter';
  orientation: 'portrait' | 'landscape';
  sections: string[];
  includeCoverLetter: boolean;
  margins: 'narrow' | 'normal' | 'wide';
  highQuality: boolean;
}

interface ExportModalProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  onExport?: (settings: ExportSettings) => Promise<{ url?: string; blob?: Blob; error?: string }>;
  previewMode?: boolean;
  className?: string;
}

const DEFAULT_SETTINGS: ExportSettings = {
  format: 'pdf',
  paperSize: 'a4',
  orientation: 'portrait',
  sections: ['personal-info', 'experience', 'education', 'skills'],
  includeCoverLetter: false,
  margins: 'normal',
  highQuality: true,
};

const AVAILABLE_SECTIONS = [
  { id: 'personal-info', label: 'Personal Information' },
  { id: 'experience', label: 'Work Experience' },
  { id: 'education', label: 'Education' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'languages', label: 'Languages' },
  { id: 'references', label: 'References' },
];

export default function ExportModal({ 
  open: controlledOpen, 
  onOpenChange: controlledOnOpenChange,
  onExport,
  previewMode = false,
  className = "" 
}: ExportModalProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const [settings, setSettings] = useState<ExportSettings>(DEFAULT_SETTINGS);
  const [isExporting, setIsExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [estimatedTime, setEstimatedTime] = useState<number | null>(null);
  const [downloadUrl, setDownloadUrl] = useState<string | null>(null);
  const [shareableLink, setShareableLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [fileSize, setFileSize] = useState<string | null>(null);

  const isControlled = controlledOpen !== undefined;
  const open = isControlled ? controlledOpen : internalOpen;
  const onOpenChange = isControlled ? controlledOnOpenChange : setInternalOpen;

  // Load settings from localStorage on mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedSettings = localStorage.getItem('export-settings');
      if (savedSettings) {
        try {
          const parsed = JSON.parse(savedSettings);
          setSettings({ ...DEFAULT_SETTINGS, ...parsed });
        } catch (error) {
          console.warn('Failed to parse saved export settings:', error);
        }
      }
    }
  }, []);

  // Save settings to localStorage when changed
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem('export-settings', JSON.stringify(settings));
    }
  }, [settings]);

  // Keyboard shortcut handler
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key === 'e') {
        event.preventDefault();
        onOpenChange?.(true);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [onOpenChange]);

  // Calculate estimated file size
  const estimateFileSize = useCallback((settings: ExportSettings) => {
    let baseSize = settings.format === 'pdf' ? 200 : 100; // KB
    baseSize += settings.sections.length * 50;
    if (settings.highQuality) baseSize *= 1.5;
    if (settings.includeCoverLetter) baseSize += 100;
    
    if (baseSize < 1024) {
      return `${Math.round(baseSize)} KB`;
    } else {
      return `${(baseSize / 1024).toFixed(1)} MB`;
    }
  }, []);

  useEffect(() => {
    setFileSize(estimateFileSize(settings));
  }, [settings, estimateFileSize]);

  const updateSetting = <K extends keyof ExportSettings>(
    key: K,
    value: ExportSettings[K]
  ) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const toggleSection = (sectionId: string) => {
    setSettings(prev => ({
      ...prev,
      sections: prev.sections.includes(sectionId)
        ? prev.sections.filter(id => id !== sectionId)
        : [...prev.sections, sectionId]
    }));
  };

  const handleExport = async () => {
    if (!onExport) {
      toast.error('Export function not provided');
      return;
    }

    setIsExporting(true);
    setProgress(0);
    setError(null);
    setDownloadUrl(null);
    setShareableLink(null);

    // Estimate time based on format and quality
    const baseTime = settings.format === 'pdf' ? 3000 : 5000;
    const qualityMultiplier = settings.highQuality ? 1.5 : 1;
    const sectionMultiplier = 1 + (settings.sections.length * 0.1);
    setEstimatedTime(Math.round(baseTime * qualityMultiplier * sectionMultiplier));

    toast.loading('Starting export...', { id: 'export-progress' });

    try {
      // Simulate progress updates
      const progressInterval = setInterval(() => {
        setProgress(prev => Math.min(prev + Math.random() * 20, 90));
      }, 300);

      const result = await onExport(settings);

      clearInterval(progressInterval);
      setProgress(100);

      if (result.error) {
        throw new Error(result.error);
      }

      if (result.blob) {
        // Client-side generation - create download URL
        const url = URL.createObjectURL(result.blob);
        setDownloadUrl(url);
      }

      if (result.url) {
        // Server-side generation - set shareable link
        setShareableLink(result.url);
      }

      toast.success('Export completed successfully!', { id: 'export-progress' });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Export failed';
      setError(errorMessage);
      toast.error(errorMessage, { id: 'export-progress' });
    } finally {
      setIsExporting(false);
      setEstimatedTime(null);
    }
  };

  const handleCancel = () => {
    setIsExporting(false);
    setProgress(0);
    setEstimatedTime(null);
    toast.info('Export cancelled', { id: 'export-progress' });
  };

  const handleDownload = () => {
    if (downloadUrl) {
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = `resume.${settings.format}`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success('Download started');
    }
  };

  const handleShare = async () => {
    if (shareableLink && typeof navigator !== "undefined" && navigator.share) {
      try {
        await navigator.share({
          title: 'My Resume',
          url: shareableLink,
        });
      } catch (error) {
        // Fallback to copying to clipboard
        if (typeof navigator !== "undefined" && navigator.clipboard) {
          await navigator.clipboard.writeText(shareableLink);
          toast.success('Link copied to clipboard');
        }
      }
    } else if (shareableLink && typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareableLink);
      toast.success('Link copied to clipboard');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className={className}>
          <FileOutput className="h-4 w-4 mr-2" />
          Export
          <Badge variant="secondary" className="ml-2 text-xs">
            ⌘E
          </Badge>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Export Resume</DialogTitle>
          <DialogDescription>
            Configure your export settings and download your resume
          </DialogDescription>
        </DialogHeader>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Settings Panel */}
          <div className="lg:col-span-2 space-y-6">
            {/* Format Selection */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Export Format</Label>
              <RadioGroup
                value={settings.format}
                onValueChange={(value: 'pdf' | 'docx') => updateSetting('format', value)}
                className="flex gap-4"
              >
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="pdf" id="pdf" />
                  <Label htmlFor="pdf" className="flex items-center gap-2">
                    <File className="h-4 w-4" />
                    PDF
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="docx" id="docx" />
                  <Label htmlFor="docx" className="flex items-center gap-2">
                    <FileOutput className="h-4 w-4" />
                    DOCX
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Separator />

            {/* Page Settings */}
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Paper Size</Label>
                <Select
                  value={settings.paperSize}
                  onValueChange={(value: 'a4' | 'letter') => updateSetting('paperSize', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="a4">A4 (210 × 297 mm)</SelectItem>
                    <SelectItem value="letter">Letter (8.5 × 11 in)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium">Orientation</Label>
                <Select
                  value={settings.orientation}
                  onValueChange={(value: 'portrait' | 'landscape') => updateSetting('orientation', value)}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Margins */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Margins</Label>
              <Select
                value={settings.margins}
                onValueChange={(value: 'narrow' | 'normal' | 'wide') => updateSetting('margins', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="narrow">Narrow (0.5 in)</SelectItem>
                  <SelectItem value="normal">Normal (1 in)</SelectItem>
                  <SelectItem value="wide">Wide (1.5 in)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Sections */}
            <div className="space-y-3">
              <Label className="text-sm font-medium">Include Sections</Label>
              <div className="grid grid-cols-2 gap-2">
                {AVAILABLE_SECTIONS.map((section) => (
                  <div key={section.id} className="flex items-center space-x-2">
                    <Checkbox
                      id={section.id}
                      checked={settings.sections.includes(section.id)}
                      onCheckedChange={() => toggleSection(section.id)}
                    />
                    <Label htmlFor={section.id} className="text-sm">
                      {section.label}
                    </Label>
                  </div>
                ))}
              </div>
            </div>

            <Separator />

            {/* Additional Options */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="cover-letter" className="text-sm font-medium">
                  Include Cover Letter
                </Label>
                <Switch
                  id="cover-letter"
                  checked={settings.includeCoverLetter}
                  onCheckedChange={(checked) => updateSetting('includeCoverLetter', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="high-quality" className="text-sm font-medium flex items-center gap-2">
                  <ImageDown className="h-4 w-4" />
                  High Quality Images
                </Label>
                <Switch
                  id="high-quality"
                  checked={settings.highQuality}
                  onCheckedChange={(checked) => updateSetting('highQuality', checked)}
                />
              </div>
            </div>
          </div>

          {/* Preview & Export Panel */}
          <div className="space-y-4">
            {/* Preview */}
            <div className="space-y-2">
              <Label className="text-sm font-medium">Preview</Label>
              <div className="border rounded-lg p-4 bg-card aspect-[8.5/11] flex items-center justify-center text-muted-foreground">
                <div className="text-center space-y-2">
                  <File className="h-8 w-8 mx-auto" />
                  <p className="text-sm">Preview will appear here</p>
                  <Badge variant="secondary" className="text-xs">
                    {settings.paperSize.toUpperCase()} • {settings.orientation}
                  </Badge>
                </div>
              </div>
            </div>

            {/* File Info */}
            <div className="space-y-2 p-3 bg-muted rounded-lg">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Format:</span>
                <span className="font-medium">{settings.format.toUpperCase()}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Estimated size:</span>
                <span className="font-medium">{fileSize}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Sections:</span>
                <span className="font-medium">{settings.sections.length}</span>
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                <p className="text-sm text-destructive">{error}</p>
              </div>
            )}

            {/* Export Progress */}
            {isExporting && (
              <div className="space-y-3" role="status" aria-live="polite">
                <div className="flex items-center justify-between">
                  <Label className="text-sm font-medium">Exporting...</Label>
                  <span className="text-sm text-muted-foreground">{progress.toFixed(0)}%</span>
                </div>
                <Progress value={progress} className="h-2" />
                {estimatedTime && (
                  <p className="text-xs text-muted-foreground">
                    Estimated time: {Math.ceil(estimatedTime / 1000)}s
                  </p>
                )}
              </div>
            )}

            {/* Download/Share Section */}
            {(downloadUrl || shareableLink) && (
              <div className="space-y-2">
                {downloadUrl && (
                  <Button onClick={handleDownload} className="w-full" size="sm">
                    <CloudDownload className="h-4 w-4 mr-2" />
                    Download File
                  </Button>
                )}
                {shareableLink && (
                  <Button onClick={handleShare} variant="outline" className="w-full" size="sm">
                    <Share2 className="h-4 w-4 mr-2" />
                    Share Link
                  </Button>
                )}
              </div>
            )}

            {/* Export Actions */}
            <div className="space-y-2">
              {!isExporting ? (
                <Button onClick={handleExport} className="w-full" disabled={!onExport}>
                  <FileOutput className="h-4 w-4 mr-2" />
                  Export Resume
                </Button>
              ) : (
                <Button onClick={handleCancel} variant="outline" className="w-full">
                  Cancel Export
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}