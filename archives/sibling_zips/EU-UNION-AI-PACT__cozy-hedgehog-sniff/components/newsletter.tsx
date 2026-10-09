"use client";
import { Container } from "@/components/container";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Mail, ArrowRight } from "lucide-react";
import { useState } from "react";

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section className="py-20 md:py-32">
      <Container>
        <Card className="max-w-3xl mx-auto p-8 md:p-12 bg-gradient-to-br from-indigo-600 to-purple-600 border-0 text-white">
          <div className="text-center">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/10 mb-6">
              <Mail className="w-6 h-6" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold mb-4">
              Stay updated with our newsletter
            </h2>
            <p className="text-indigo-100 mb-8 max-w-md mx-auto">
              Get the latest product updates, tips, and insights delivered straight to your inbox. No spam, unsubscribe anytime.
            </p>
            
            {submitted ? (
              <div className="bg-white/10 rounded-lg p-4 text-white">
                Thanks for subscribing! Check your inbox to confirm.
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-white/10 border-white/20 text-white placeholder:text-indigo-200 focus:ring-white/50"
                />
                <Button type="submit" variant="secondary" className="gap-2 whitespace-nowrap">
                  Subscribe
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </form>
            )}
            
            <p className="text-xs text-indigo-200 mt-4">
              By subscribing, you agree to our Privacy Policy and Terms of Service.
            </p>
          </div>
        </Card>
      </Container>
    </section>
  );
}
