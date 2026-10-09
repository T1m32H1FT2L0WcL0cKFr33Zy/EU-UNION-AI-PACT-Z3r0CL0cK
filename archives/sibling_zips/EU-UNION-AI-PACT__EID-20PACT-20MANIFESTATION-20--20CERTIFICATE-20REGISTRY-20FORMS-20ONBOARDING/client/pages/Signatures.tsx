import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { AppNavigation } from '@/components/AppNavigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import { SignatureCanvas, SignatureCanvasRef } from '@/components/SignatureCanvas';
import { MatrixWave } from '@/components/MatrixWave';
import { ShootingStars } from '@/components/ShootingStars';
import { 
  CreateSignatureRequest, 
  CreateSignatureResponse, 
  SignatureCategory,
  VerifyPhoneRequest,
  VerificationResponse 
} from '@shared/signatures';
import { 
  PenTool, 
  Mail, 
  Phone, 
  Shield, 
  Star,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react';
import { cn } from '@/lib/utils';

const categoryConfig = {
  gold: { 
    name: 'Gold Star', 
    color: 'from-yellow-400 to-yellow-600', 
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    icon: '⭐',
    description: 'Premium signature level'
  },
  red: { 
    name: 'Red Diamond', 
    color: 'from-red-400 to-red-600', 
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    icon: '💎',
    description: 'Important priority'
  },
  blue: { 
    name: 'Blue Sapphire', 
    color: 'from-blue-400 to-blue-600', 
    bgColor: 'bg-blue-500/10',
    borderColor: 'border-blue-500/30',
    icon: '💠',
    description: 'Professional level'
  },
  pink: { 
    name: 'Pink Crystal', 
    color: 'from-pink-400 to-pink-600', 
    bgColor: 'bg-pink-500/10',
    borderColor: 'border-pink-500/30',
    icon: '🌸',
    description: 'Special category'
  },
  green: { 
    name: 'Green Emerald', 
    color: 'from-green-400 to-green-600', 
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    icon: '💚',
    description: 'Eco-friendly choice'
  },
  silver: { 
    name: 'Silver Moon', 
    color: 'from-gray-300 to-gray-500', 
    bgColor: 'bg-gray-500/10',
    borderColor: 'border-gray-500/30',
    icon: '🌙',
    description: 'Standard signature'
  }
};

export default function Signatures() {
  const signatureRef = useRef<SignatureCanvasRef>(null);
  const [selectedCategory, setSelectedCategory] = useState<SignatureCategory>('gold');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<'form' | 'email-verification' | 'phone-verification' | 'completed'>('form');
  const [signatureId, setSignatureId] = useState<string>('');
  const [verificationCode, setVerificationCode] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    age: '',
    location: '',
    phoneNumber: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // Validate signature
      if (!signatureRef.current || signatureRef.current.isEmpty()) {
        toast.error('Please provide your signature');
        return;
      }

      const signatureData = signatureRef.current.getSignatureData();
      if (!signatureData) {
        toast.error('Failed to capture signature');
        return;
      }

      const request: CreateSignatureRequest = {
        name: formData.name,
        email: formData.email,
        age: parseInt(formData.age),
        location: formData.location,
        phoneNumber: formData.phoneNumber,
        category: selectedCategory,
        signatureData
      };

      const response = await fetch('/api/signatures', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create signature');
      }

      const data: CreateSignatureResponse = await response.json();
      
      setSignatureId(data.signature.id);
      setStep('email-verification');
      
      toast.success('Signature created!', {
        description: 'Please check your email for verification.'
      });

    } catch (error) {
      console.error('Error creating signature:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to create signature');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePhoneVerification = async () => {
    if (!verificationCode.trim()) {
      toast.error('Please enter the verification code');
      return;
    }

    try {
      const request: VerifyPhoneRequest = {
        token: signatureId,
        code: verificationCode
      };

      const response = await fetch('/api/signatures/verify-phone', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request)
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to verify phone');
      }

      const data: VerificationResponse = await response.json();
      
      if (data.success) {
        setStep('completed');
        toast.success('Signature verified!', {
          description: 'Your signature has been successfully recorded.'
        });
      }

    } catch (error) {
      console.error('Error verifying phone:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to verify phone');
    }
  };

  const resetForm = () => {
    setStep('form');
    setFormData({
      name: '',
      email: '',
      age: '',
      location: '',
      phoneNumber: ''
    });
    setVerificationCode('');
    setSignatureId('');
    signatureRef.current?.clearSignature();
  };

  if (step === 'email-verification') {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <MatrixWave />
        <ShootingStars />
        <AppNavigation />

        <div className="relative z-20 container mx-auto py-8 px-4 max-w-2xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Mail className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Email Verification
              </h1>
            </div>
            <p className="text-muted-foreground">
              We've sent a verification email to <strong>{formData.email}</strong>
            </p>
          </div>

          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="p-8 text-center space-y-6">
              <div className="flex justify-center">
                <Clock className="h-16 w-16 text-primary animate-pulse" />
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-2">Check Your Email</h3>
                <p className="text-muted-foreground">
                  Click the verification link in your email to proceed to phone verification.
                </p>
              </div>

              <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg">
                <strong>Note:</strong> This is a demo system. Check the browser console for the verification link.
              </div>

              <Button 
                variant="outline" 
                onClick={() => setStep('phone-verification')}
                className="w-full"
              >
                Skip to Phone Verification (Demo)
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'phone-verification') {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <MatrixWave />
        <ShootingStars />
        <AppNavigation />

        <div className="relative z-20 container mx-auto py-8 px-4 max-w-2xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <Phone className="h-8 w-8 text-primary" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                Phone Verification
              </h1>
            </div>
            <p className="text-muted-foreground">
              Enter the 6-digit code sent to <strong>{formData.phoneNumber}</strong>
            </p>
          </div>

          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="p-8 space-y-6">
              <div className="text-center">
                <Shield className="h-16 w-16 text-primary mx-auto mb-4" />
                <h3 className="text-xl font-semibold mb-2">Verification Code</h3>
              </div>

              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="verification-code">6-Digit Code</Label>
                  <Input
                    id="verification-code"
                    placeholder="123456"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    className="text-center text-2xl tracking-widest"
                    maxLength={6}
                  />
                </div>

                <div className="text-sm text-muted-foreground bg-muted/50 p-4 rounded-lg">
                  <strong>Demo Code:</strong> Check the browser console for your verification code.
                </div>

                <Button 
                  onClick={handlePhoneVerification}
                  disabled={verificationCode.length !== 6}
                  className="w-full"
                >
                  Verify Phone Number
                </Button>

                <Button 
                  variant="outline" 
                  onClick={() => setStep('form')}
                  className="w-full"
                >
                  Back to Form
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (step === 'completed') {
    return (
      <div className="min-h-screen relative overflow-hidden">
        <MatrixWave />
        <ShootingStars />
        <AppNavigation />

        <div className="relative z-20 container mx-auto py-8 px-4 max-w-2xl">
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <CheckCircle className="h-8 w-8 text-green-500" />
              <h1 className="text-3xl font-bold bg-gradient-to-r from-green-400 to-green-600 bg-clip-text text-transparent">
                Signature Complete!
              </h1>
            </div>
          </div>

          <Card className="bg-card/50 backdrop-blur border-green-500/20">
            <CardContent className="p-8 text-center space-y-6">
              <div className="flex justify-center">
                <div className={cn(
                  "p-4 rounded-full",
                  categoryConfig[selectedCategory].bgColor,
                  categoryConfig[selectedCategory].borderColor,
                  "border-2"
                )}>
                  <Star className="h-12 w-12 text-primary" />
                </div>
              </div>
              
              <div>
                <h3 className="text-xl font-semibold mb-2">Successfully Verified!</h3>
                <p className="text-muted-foreground">
                  Your <strong>{categoryConfig[selectedCategory].name}</strong> signature has been recorded.
                </p>
              </div>

              <div className="space-y-2">
                <div className="text-sm font-medium">Signature Details:</div>
                <div className="text-sm text-muted-foreground space-y-1">
                  <div>Name: {formData.name}</div>
                  <div>Category: {categoryConfig[selectedCategory].icon} {categoryConfig[selectedCategory].name}</div>
                  <div>Location: {formData.location}</div>
                </div>
              </div>

              <Button onClick={resetForm} className="w-full">
                Create Another Signature
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      <MatrixWave />
      <ShootingStars />
      <AppNavigation />

      <div className="relative z-20 container mx-auto py-8 px-4 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 rounded-full bg-primary/10 border-2 border-primary/20">
              <PenTool className="h-8 w-8 text-primary" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Signature Collection
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Create your verified digital signature with our secure collection system
          </p>
        </div>

        {/* Category Selection */}
        <Card className="mb-8 bg-card/50 backdrop-blur border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-primary" />
              Choose Your Signature Category
            </CardTitle>
            <CardDescription>
              Select a category that represents your signature preference
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              {Object.entries(categoryConfig).map(([key, config]) => (
                <button
                  key={key}
                  onClick={() => setSelectedCategory(key as SignatureCategory)}
                  className={cn(
                    "p-4 rounded-lg border-2 transition-all duration-300 text-left",
                    selectedCategory === key 
                      ? `${config.borderColor} ${config.bgColor} scale-105 shadow-lg` 
                      : "border-muted hover:border-primary/30 bg-muted/20"
                  )}
                >
                  <div className="text-2xl mb-2">{config.icon}</div>
                  <div className="font-semibold text-sm">{config.name}</div>
                  <div className="text-xs text-muted-foreground">{config.description}</div>
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Personal Information */}
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader>
                <CardTitle>Personal Information</CardTitle>
                <CardDescription>
                  All fields are required for verification
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Full Name</Label>
                    <Input
                      id="name"
                      placeholder="John Doe"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age"
                      type="number"
                      min="1"
                      max="120"
                      placeholder="25"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="john@example.com"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone">Phone Number</Label>
                  <Input
                    id="phone"
                    type="tel"
                    placeholder="+1 (555) 123-4567"
                    value={formData.phoneNumber}
                    onChange={(e) => setFormData({ ...formData, phoneNumber: e.target.value })}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    placeholder="City, Country"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    required
                  />
                </div>
              </CardContent>
            </Card>

            {/* Signature Canvas */}
            <Card className="bg-card/50 backdrop-blur border-primary/20">
              <CardHeader>
                <CardTitle>Digital Signature</CardTitle>
                <CardDescription>
                  Draw your signature using your mouse or finger
                </CardDescription>
              </CardHeader>
              <CardContent>
                <SignatureCanvas
                  ref={signatureRef}
                  width={400}
                  height={200}
                  className="w-full"
                />
                
                <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-2 text-sm">
                    <AlertCircle className="h-4 w-4 text-primary" />
                    <span className="font-medium">Verification Process:</span>
                  </div>
                  <ul className="text-sm text-muted-foreground mt-2 space-y-1">
                    <li>1. Complete form and signature</li>
                    <li>2. Verify email address</li>
                    <li>3. Verify phone number</li>
                    <li>4. Signature recorded securely</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Submit Button */}
          <Card className="bg-card/50 backdrop-blur border-primary/20">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold">Selected Category:</div>
                  <Badge 
                    variant="outline" 
                    className={cn(
                      "mt-1",
                      categoryConfig[selectedCategory].borderColor
                    )}
                  >
                    {categoryConfig[selectedCategory].icon} {categoryConfig[selectedCategory].name}
                  </Badge>
                </div>
                
                <Button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="min-w-[200px]"
                >
                  {isSubmitting ? (
                    <>
                      <Shield className="mr-2 h-4 w-4 animate-spin" />
                      Creating Signature...
                    </>
                  ) : (
                    <>
                      <PenTool className="mr-2 h-4 w-4" />
                      Submit Signature
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </form>
      </div>
    </div>
  );
}
