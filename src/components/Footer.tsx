"use client";

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Rss } from "lucide-react";

interface NewsletterFormData {
  email: string;
}

export default function Footer() {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<NewsletterFormData>({
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: NewsletterFormData) => {
    setIsSubmitting(true);
    
    // Simulate API call
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Basic email validation
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.email)) {
        toast.error("Please enter a valid email address");
        return;
      }
      
      toast.success("Successfully subscribed to our newsletter!");
      form.reset();
    } catch (error) {
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const footerLinks = {
    product: [
      { name: "Features", href: "#" },
      { name: "Integrations", href: "#" },
      { name: "Pricing", href: "#" },
      { name: "API", href: "#" },
    ],
    company: [
      { name: "About", href: "#" },
      { name: "Blog", href: "#" },
      { name: "Careers", href: "#" },
      { name: "Contact", href: "#" },
    ],
    resources: [
      { name: "Documentation", href: "#" },
      { name: "Help Center", href: "#" },
      { name: "Community", href: "#" },
      { name: "Status", href: "#" },
    ],
    legal: [
      { name: "Privacy", href: "#" },
      { name: "Terms", href: "#" },
      { name: "Security", href: "#" },
    ],
  };

  return (
    <footer className="bg-muted/30 border-t border-border mt-24">
      <div className="container mx-auto px-6 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
          {/* Left Area - Brand */}
          <div className="lg:col-span-3">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
                <div className="w-4 h-4 bg-primary-foreground rounded-sm" />
              </div>
              <span className="font-display font-semibold text-lg text-foreground">
                YourBrand
              </span>
            </div>
            <p className="text-sm text-muted-foreground mb-4 leading-relaxed">
              Professional tools for modern teams. Build, collaborate, and scale with confidence.
            </p>
            <p className="text-xs text-muted-foreground">
              © 2024 YourBrand. All rights reserved.
            </p>
          </div>

          {/* Center - Link Columns */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              <div>
                <h6 className="font-display font-semibold text-sm text-foreground mb-4">
                  Product
                </h6>
                <ul className="space-y-3">
                  {footerLinks.product.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 no-underline"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h6 className="font-display font-semibold text-sm text-foreground mb-4">
                  Company
                </h6>
                <ul className="space-y-3">
                  {footerLinks.company.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 no-underline"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h6 className="font-display font-semibold text-sm text-foreground mb-4">
                  Resources
                </h6>
                <ul className="space-y-3">
                  {footerLinks.resources.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 no-underline"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h6 className="font-display font-semibold text-sm text-foreground mb-4">
                  Legal
                </h6>
                <ul className="space-y-3">
                  {footerLinks.legal.map((link) => (
                    <li key={link.name}>
                      <a
                        href={link.href}
                        className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 no-underline"
                      >
                        {link.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Right Area - Newsletter & Social */}
          <div className="lg:col-span-3">
            <div className="space-y-6">
              {/* Newsletter */}
              <div>
                <h6 className="font-display font-semibold text-sm text-foreground mb-4">
                  Stay Updated
                </h6>
                <Form {...form}>
                  <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="sr-only">Email address</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter your email"
                              {...field}
                              className="text-sm h-9 bg-card border-input focus:border-ring focus:ring-1 focus:ring-ring"
                              disabled={isSubmitting}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <Button 
                      type="submit" 
                      size="sm" 
                      className="w-full h-9 text-sm font-medium"
                      disabled={isSubmitting}
                    >
                      {isSubmitting ? "Subscribing..." : "Subscribe"}
                    </Button>
                  </form>
                </Form>
              </div>

              {/* Social Icons */}
              <div>
                <h6 className="font-display font-semibold text-sm text-foreground mb-4">
                  Follow Us
                </h6>
                <div className="flex items-center gap-3">
                  <button 
                    className="w-8 h-8 rounded-md bg-card border border-input hover:bg-accent hover:border-ring transition-colors duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                    aria-label="Follow us on Twitter"
                  >
                    <span className="text-xs font-mono text-muted-foreground">𝕏</span>
                  </button>
                  <button 
                    className="w-8 h-8 rounded-md bg-card border border-input hover:bg-accent hover:border-ring transition-colors duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                    aria-label="Follow us on LinkedIn"
                  >
                    <span className="text-xs font-mono text-muted-foreground">in</span>
                  </button>
                  <button 
                    className="w-8 h-8 rounded-md bg-card border border-input hover:bg-accent hover:border-ring transition-colors duration-200 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:ring-offset-background"
                    aria-label="Subscribe to our RSS feed"
                  >
                    <Rss className="w-3 h-3 text-muted-foreground" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}