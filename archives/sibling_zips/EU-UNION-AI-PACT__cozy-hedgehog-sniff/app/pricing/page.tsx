"use client";
import { Container } from "@/components/container";
import { Heading } from "@/components/heading";
import { Subheading } from "@/components/subheading";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check } from "lucide-react";
import Link from "next/link";

const plans = [
  {
    name: "Starter",
    price: "29",
    period: "month",
    description: "Perfect for small teams getting started",
    features: [
      "Up to 5 team members",
      "10,000 API requests/month",
      "Basic analytics",
      "Email support",
      "5GB storage",
    ],
    cta: "Start Free Trial",
    popular: false,
    href: "/signup",
  },
  {
    name: "Pro",
    price: "99",
    period: "month",
    description: "For growing businesses that need more",
    features: [
      "Up to 25 team members",
      "100,000 API requests/month",
      "Advanced analytics & reports",
      "Priority support",
      "50GB storage",
      "Custom integrations",
      "SSO authentication",
    ],
    cta: "Start Free Trial",
    popular: true,
    href: "/signup",
  },
  {
    name: "Enterprise",
    price: "299",
    period: "month",
    description: "For large organizations with custom needs",
    features: [
      "Unlimited team members",
      "Unlimited API requests",
      "Custom analytics dashboards",
      "24/7 dedicated support",
      "Unlimited storage",
      "Custom integrations",
      "SSO & SAML",
      "SLA guarantee",
      "Dedicated account manager",
    ],
    cta: "Contact Sales",
    popular: false,
    href: "/contact",
  },
];

export default function PricingPage() {
  return (
    <div className="py-20 md:py-32">
      <Container>
        <div className="text-center mb-16">
          <Heading>Simple, transparent pricing</Heading>
          <Subheading>
            Choose the plan that fits your needs. All plans include a 14-day free trial.
          </Subheading>
        </div>
        
        <div className="grid md:grid-cols-3 gap-6 max-w-6xl mx-auto">
          {plans.map((plan, index) => (
            <Card 
              key={index} 
              className={`p-6 relative ${plan.popular ? 'border-indigo-500 ring-2 ring-indigo-500/20' : ''}`}
            >
              {plan.popular && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-medium rounded-full">
                  Most Popular
                </div>
              )}
              <div className="text-center mb-6">
                <h3 className="text-xl font-semibold mb-2">{plan.name}</h3>
                <p className="text-sm text-neutral-500 mb-4">{plan.description}</p>
                <div className="flex items-baseline justify-center gap-1">
                  <span className="text-4xl font-bold">${plan.price}</span>
                  <span className="text-neutral-500">/{plan.period}</span>
                </div>
              </div>
              <ul className="space-y-3 mb-6">
                {plan.features.map((feature, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm">
                    <Check className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Link href={plan.href}>
                <Button className="w-full" variant={plan.popular ? "default" : "outline"}>
                  {plan.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
        
        <p className="text-center text-neutral-500 mt-8">
          All prices in USD. Cancel anytime. No hidden fees.
        </p>
      </Container>
    </div>
  );
}
