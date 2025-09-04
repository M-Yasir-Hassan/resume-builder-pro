"use client"

import { Button } from "@/components/ui/button"
import { CheckCircle, FileText, Wand2, Download } from "lucide-react"

interface HeroLandingProps {
  onBuildResumeClick?: () => void
  onBrowseTemplatesClick?: () => void
}

export default function HeroLanding({ onBuildResumeClick, onBrowseTemplatesClick }: HeroLandingProps) {
  const benefits = [
    {
      icon: Wand2,
      text: "AI-powered text generation for compelling content"
    },
    {
      icon: FileText,
      text: "Drag-and-drop customization with real-time preview"
    },
    {
      icon: Download,
      text: "Export to PDF and DOCX formats instantly"
    }
  ]

  return (
    <section className="bg-muted/30 py-16 md:py-24">
      <div className="container mx-auto px-6 max-w-7xl">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Left Content Column */}
          <div className="space-y-8">
            <div className="space-y-6">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-display font-black leading-tight tracking-tight">
                Build your perfect resume in{" "}
                <mark className="bg-accent text-accent-foreground px-2 py-1 rounded-lg">
                  minutes
                </mark>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-2xl">
                Create professional resumes with AI assistance, beautiful templates, and seamless export options. 
                Stand out from the crowd with a resume that gets you noticed.
              </p>
            </div>

            {/* Benefits List */}
            <div className="space-y-4">
              {benefits.map((benefit, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className="flex-shrink-0 w-5 h-5 mt-1">
                    <CheckCircle className="w-5 h-5 text-success" />
                  </div>
                  <div className="flex items-center gap-2">
                    <benefit.icon className="w-4 h-4 text-muted-foreground" />
                    <span className="text-foreground font-medium">{benefit.text}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Button
                size="lg"
                onClick={onBuildResumeClick}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8 py-3 text-base font-semibold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200"
                aria-label="Start building your resume with our AI-powered builder"
              >
                Build your resume
              </Button>
              
              <Button
                variant="outline"
                size="lg"
                onClick={onBrowseTemplatesClick}
                className="border-border hover:bg-secondary text-secondary-foreground px-8 py-3 text-base font-semibold rounded-lg transition-all duration-200"
                aria-label="Browse our collection of professional resume templates"
              >
                Browse templates
              </Button>
            </div>
          </div>

          {/* Right Visual Column */}
          <div className="flex justify-center lg:justify-end">
            <div className="relative max-w-md w-full">
              {/* Resume Mockup */}
              <div className="bg-card border border-border rounded-2xl shadow-2xl overflow-hidden transform hover:scale-105 transition-transform duration-300">
                <svg
                  viewBox="0 0 400 500"
                  className="w-full h-auto"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  role="img"
                  aria-label="Professional resume template preview"
                >
                  {/* Header */}
                  <rect width="400" height="80" fill="#f8fafc" />
                  <rect x="30" y="20" width="120" height="16" rx="2" fill="#0f1420" />
                  <rect x="30" y="44" width="80" height="12" rx="2" fill="#667085" />
                  
                  {/* Contact Info */}
                  <rect x="250" y="25" width="120" height="8" rx="1" fill="#667085" />
                  <rect x="250" y="38" width="100" height="8" rx="1" fill="#667085" />
                  <rect x="250" y="51" width="110" height="8" rx="1" fill="#667085" />
                  
                  {/* Section Headers */}
                  <rect x="30" y="110" width="80" height="14" rx="2" fill="#0f1420" />
                  <rect x="30" y="200" width="90" height="14" rx="2" fill="#0f1420" />
                  <rect x="30" y="320" width="70" height="14" rx="2" fill="#0f1420" />
                  
                  {/* Content Lines */}
                  <rect x="30" y="140" width="300" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="155" width="280" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="170" width="290" height="8" rx="1" fill="#667085" />
                  
                  <rect x="30" y="230" width="320" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="245" width="300" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="260" width="280" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="280" width="310" height="8" rx="1" fill="#667085" />
                  
                  <rect x="30" y="350" width="250" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="365" width="270" height="8" rx="1" fill="#667085" />
                  <rect x="30" y="380" width="220" height="8" rx="1" fill="#667085" />
                  
                  {/* Accent Elements */}
                  <rect x="25" y="110" width="3" height="14" rx="1.5" fill="#16a34a" />
                  <rect x="25" y="200" width="3" height="14" rx="1.5" fill="#16a34a" />
                  <rect x="25" y="320" width="3" height="14" rx="1.5" fill="#16a34a" />
                </svg>
              </div>
              
              {/* Subtle background accent */}
              <div className="absolute -inset-4 bg-gradient-to-br from-accent/20 to-transparent rounded-3xl -z-10" />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}