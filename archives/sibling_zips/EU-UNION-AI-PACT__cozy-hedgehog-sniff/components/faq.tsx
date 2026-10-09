"use client";
import { Container } from "@/components/container";
import { Heading } from "@/components/heading";
import { Subheading } from "@/components/subheading";
import { Card } from "@/components/ui/card";
import { ChevronDown, HelpCircle } from "lucide-react";
import { useState } from "react";

const faqs = [
  {
    question: "How does the 14-day free trial work?",
    answer: "You get full access to all Pro features for 14 days. No credit card required to start. At the end of your trial, you can choose to continue with a paid plan or cancel with no obligations.",
  },
  {
    question: "Can I change my plan later?",
    answer: "Absolutely! You can upgrade or downgrade your plan at any time. Changes take effect immediately, and we will prorate your billing accordingly.",
  },
  {
    question: "What payment methods do you accept?",
    answer: "We accept all major credit cards (Visa, Mastercard, American Express), PayPal, and wire transfers for annual enterprise plans.",
  },
  {
    question: "Is my data secure?",
    answer: "Security is our top priority. We use bank-level AES-256 encryption, are SOC 2 Type II compliant, and conduct regular security audits.",
  },
  {
    question: "Do you offer custom solutions for enterprises?",
    answer: "Yes! Our Enterprise plan includes custom integrations, dedicated support, SLA guarantees, and flexible pricing.",
  },
  {
    question: "What kind of support do you provide?",
    answer: "We offer email support for all plans, priority support for Pro users, and 24/7 dedicated support for Enterprise customers.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  return (
    <section id="faq" className="py-20 md:py-32">
      <Container>
        <div className="text-center mb-16">
          <Heading>Frequently asked questions</Heading>
          <Subheading>
            Everything you need to know about our platform.
          </Subheading>
        </div>
        
        <div className="max-w-3xl mx-auto space-y-3">
          {faqs.map((faq, index) => (
            <Card key={index} className="overflow-hidden">
              <button
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                className="flex items-center justify-between w-full p-4 text-left font-medium hover:text-indigo-600 transition-colors"
              >
                <span className="flex items-center gap-3">
                  <HelpCircle className="w-5 h-5 text-indigo-600" />
                  {faq.question}
                </span>
                <ChevronDown 
                  className={`w-4 h-4 transition-transform ${openIndex === index ? "rotate-180" : ""}`} 
                />
              </button>
              {openIndex === index && (
                <div className="px-4 pb-4 pt-0 text-neutral-600 dark:text-neutral-400 border-t border-neutral-100 dark:border-neutral-800">
                  <div className="pt-4">{faq.answer}</div>
                </div>
              )}
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}
