import { Container } from "@/components/container";
import { Heading } from "@/components/heading";
import { Subheading } from "@/components/subheading";
import { Card } from "@/components/ui/card";
import { Mail, Phone, MapPin } from "lucide-react";
import { KleapForm } from "@/components/kleap-form";

export default function ContactPage() {
  return (
    <div className="py-20 md:py-32">
      <Container>
        <div className="text-center mb-16">
          <Heading>Kontakt aufnehmen</Heading>
          <Subheading>
            Haben Sie Fragen? Wir freuen uns von Ihnen zu hören.
          </Subheading>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {/* Contact Info */}
          <div className="space-y-6">
            <Card className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                  <Mail className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">E-Mail</h3>
                  <p className="text-neutral-600 dark:text-neutral-400">hello@nextgensaas.com</p>
                </div>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Telefon</h3>
                  <p className="text-neutral-600 dark:text-neutral-400">+49 (0) 123 456 789</p>
                </div>
              </div>
            </Card>
            
            <Card className="p-6">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">Adresse</h3>
                  <p className="text-neutral-600 dark:text-neutral-400">
                    Musterstraße 123<br />
                    10115 Berlin
                  </p>
                </div>
              </div>
            </Card>
          </div>
          
          {/* Contact Form */}
          <Card className="p-6 md:p-8">
            <KleapForm
              formId="contact"
              title="Kontaktformular"
              fields={[
                { name: "name", label: "Name", type: "text", required: true },
                { name: "email", label: "E-Mail", type: "email", required: true },
                { name: "company", label: "Firma", type: "text" },
                { name: "subject", label: "Betreff", type: "select", options: ["Allgemeine Anfrage", "Support", "Vertrieb", "Partnerschaft"], required: true },
                { name: "message", label: "Nachricht", type: "textarea", required: true }
              ]}
              submitText="Nachricht senden"
              successMessage="Vielen Dank! Wir melden uns innerhalb von 24 Stunden bei Ihnen."
            />
          </Card>
        </div>
      </Container>
    </div>
  );
}
