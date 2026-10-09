"use client";
import { Container } from "@/components/container";
import { Heading } from "@/components/heading";
import { Subheading } from "@/components/subheading";
import { Card } from "@/components/ui/card";
import { Zap, BarChart3, Shield, Globe, Clock, Users } from "lucide-react";

const features = [
  {
    icon: Zap,
    title: "Lightning Fast",
    description: "Process data 10x faster with our optimized infrastructure and edge computing capabilities.",
  },
  {
    icon: BarChart3,
    title: "Advanced Analytics",
    description: "Get real-time insights with customizable dashboards and AI-powered predictions.",
  },
  {
    icon: Shield,
    title: "Enterprise Security",
    description: "Bank-level encryption, SOC 2 compliance, and advanced access controls protect your data.",
  },
  {
    icon: Globe,
    title: "Global Scale",
    description: "Deploy worldwide with our network of data centers across 50+ regions.",
  },
  {
    icon: Clock,
    title: "24/7 Support",
    description: "Our expert team is available around the clock to help you succeed.",
  },
  {
    icon: Users,
    title: "Team Collaboration",
    description: "Work seamlessly with your team using real-time collaboration tools.",
  },
];

export function Features() {
  return (
    <section id="features" className="py-20 md:py-32 bg-neutral-50 dark:bg-neutral-900/50">
      <Container>
        <div className="text-center mb-16">
          <Heading>Everything you need to scale</Heading>
          <Subheading>
            Powerful features to help you automate workflows, analyze data, and grow your business.
          </Subheading>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card key={index} className="p-6 hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-neutral-600 dark:text-neutral-400">{feature.description}</p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
