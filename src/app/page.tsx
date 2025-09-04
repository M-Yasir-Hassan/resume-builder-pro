"use client";

import { useState, useCallback } from 'react';
import Header from '@/components/Header';
import HeroLanding from '@/components/HeroLanding';
import ResumeBuilder from '@/components/ResumeBuilder';
import TemplatesGallery from '@/components/TemplatesGallery';
import Footer from '@/components/Footer';
import ToastProvider from '@/components/ToastProvider';

export default function HomePage() {
  const [activeSection, setActiveSection] = useState<'hero' | 'builder' | 'templates'>('hero');
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [isSignedIn, setIsSignedIn] = useState(false);

  const scrollToBuilder = useCallback(() => {
    setActiveSection('builder');
    setTimeout(() => {
      const builderElement = document.getElementById('resume-builder');
      if (builderElement) {
        builderElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }, []);

  const scrollToTemplates = useCallback(() => {
    setActiveSection('templates');
    setTimeout(() => {
      const templatesElement = document.getElementById('templates-gallery');
      if (templatesElement) {
        templatesElement.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 100);
  }, []);

  const handleTemplateSelect = useCallback((templateId: string) => {
    setSelectedTemplate(templateId);
    scrollToBuilder();
  }, [scrollToBuilder]);

  return (
    <>
      <ToastProvider />
      <div className="min-h-screen flex flex-col bg-background">
        {/* Header */}
        <Header 
          signedIn={isSignedIn}
          userName={isSignedIn ? "John Doe" : undefined}
        />

        {/* Main Content */}
        <main className="flex-1">
          {/* Hero Section */}
          <HeroLanding 
            onBuildResumeClick={scrollToBuilder}
            onBrowseTemplatesClick={scrollToTemplates}
          />

          {/* Resume Builder Section */}
          <section 
            id="resume-builder" 
            className="container mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24"
          >
            <div className="max-w-7xl mx-auto">
              <div className="mb-12 text-center">
                <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
                  Build Your Professional Resume
                </h2>
                <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                  Use our powerful editor to create a resume that stands out. 
                  Drag and drop sections, customize content, and see real-time previews.
                </p>
              </div>
              
              <div className="bg-card border border-border rounded-xl shadow-lg overflow-hidden">
                <ResumeBuilder />
              </div>
            </div>
          </section>

          {/* Templates Gallery Section */}
          <section 
            id="templates-gallery" 
            className="bg-muted/30 py-16 lg:py-24"
          >
            <div className="container mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto">
                <div className="mb-12 text-center">
                  <h2 className="text-3xl lg:text-4xl font-display font-bold mb-4">
                    Professional Templates
                  </h2>
                  <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                    Choose from our collection of professionally designed templates 
                    optimized for different industries and career levels.
                  </p>
                </div>
                
                <TemplatesGallery onTemplateSelect={handleTemplateSelect} />
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <Footer />
      </div>
    </>
  );
}