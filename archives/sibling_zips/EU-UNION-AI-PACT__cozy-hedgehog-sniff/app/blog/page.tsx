import { Container } from "@/components/container";
import { Heading } from "@/components/heading";
import { Subheading } from "@/components/subheading";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar, Clock, ArrowRight } from "lucide-react";
import Link from "next/link";

const blogPosts = [
  {
    id: 1,
    title: "How to Automate Your Workflow in 2024",
    excerpt: "Discover the best practices for automating repetitive tasks and freeing up time for what matters.",
    date: "2024-01-15",
    readTime: "5 min",
    category: "Automation",
    slug: "automate-workflow-2024"
  },
  {
    id: 2,
    title: "The Future of SaaS: AI Integration",
    excerpt: "Explore how artificial intelligence is reshaping the SaaS landscape and what it means for your business.",
    date: "2024-01-10",
    readTime: "7 min",
    category: "AI",
    slug: "future-saas-ai"
  },
  {
    id: 3,
    title: "10 Metrics Every SaaS Company Should Track",
    excerpt: "Learn about the key performance indicators that matter most for subscription-based businesses.",
    date: "2024-01-05",
    readTime: "6 min",
    category: "Analytics",
    slug: "saas-metrics"
  },
  {
    id: 4,
    title: "Building a Scalable Tech Stack",
    excerpt: "A comprehensive guide to choosing the right tools and infrastructure for growth.",
    date: "2023-12-28",
    readTime: "8 min",
    category: "Engineering",
    slug: "scalable-tech-stack"
  },
  {
    id: 5,
    title: "Customer Success: Beyond the Sale",
    excerpt: "Why customer onboarding and retention are the secret weapons of successful SaaS companies.",
    date: "2023-12-20",
    readTime: "5 min",
    category: "Growth",
    slug: "customer-success"
  },
  {
    id: 6,
    title: "Security Best Practices for SaaS",
    excerpt: "Protect your users and your reputation with these essential security measures.",
    date: "2023-12-15",
    readTime: "6 min",
    category: "Security",
    slug: "saas-security"
  },
];

export default function BlogPage() {
  return (
    <div className="py-20 md:py-32">
      <Container>
        <div className="text-center mb-16">
          <Heading>Unser Blog</Heading>
          <Subheading>
            Aktuelle Einblicke, Tipps und Trends aus der SaaS-Welt.
          </Subheading>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {blogPosts.map((post) => (
            <Card key={post.id} className="p-6 flex flex-col h-full hover:shadow-lg transition-shadow">
              <div className="text-xs font-medium text-indigo-600 mb-3">
                {post.category}
              </div>
              <h3 className="text-lg font-semibold mb-3 flex-grow">
                {post.title}
              </h3>
              <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-4 flex-grow">
                {post.excerpt}
              </p>
              <div className="flex items-center gap-4 text-xs text-neutral-500 mb-4">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  {post.date}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  {post.readTime}
                </span>
              </div>
              <Link href={`/blog/${post.slug}`}>
                <Button variant="outline" className="w-full gap-2">
                  Mehr lesen
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </Container>
    </div>
  );
}
