"use client";
import { Container } from "@/components/container";
import { Heading } from "@/components/heading";
import { Subheading } from "@/components/subheading";
import { Card } from "@/components/ui/card";
import { Star } from "lucide-react";

const testimonials = [
  {
    name: "Sarah Chen",
    role: "CTO at TechStart",
    content: "This platform transformed how we handle our workflows. We reduced processing time by 70% and our team can focus on what matters.",
    rating: 5,
  },
  {
    name: "Michael Roberts",
    role: "Founder at GrowthLabs",
    content: "The analytics capabilities are incredible. We now make data-driven decisions faster than ever before.",
    rating: 5,
  },
  {
    name: "Emily Watson",
    role: "VP Operations at ScaleCo",
    content: "Best investment we made this year. The support team is phenomenal and the product keeps getting better.",
    rating: 5,
  },
];

export function Testimonials() {
  return (
    <section id="testimonials" className="py-20 md:py-32">
      <Container>
        <div className="text-center mb-16">
          <Heading>Loved by teams worldwide</Heading>
          <Subheading>
            See what our customers have to say about their experience.
          </Subheading>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((testimonial, index) => (
            <Card key={index} className="p-6">
              <div className="flex gap-1 mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                ))}
              </div>
              <p className="text-neutral-700 dark:text-neutral-300 mb-4">
                &ldquo;{testimonial.content}&rdquo;
              </p>
              <div>
                <p className="font-semibold">{testimonial.name}</p>
                <p className="text-sm text-neutral-500">{testimonial.role}</p>
              </div>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
