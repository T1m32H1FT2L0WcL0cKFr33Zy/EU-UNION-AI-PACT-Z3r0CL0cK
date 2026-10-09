import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useRealAuth } from '../hooks/useRealAuth';
import { toast } from 'sonner';
import {
  Github,
  GoogleLogo,
  MicrosoftLogo,
  Code,
  User,
  FileText,
  Send,
  Download,
  Upload,
  Folder,
  ChatCircle
} from '@phosphor-icons/react';

export function ServiceIntegrations() {
  const { 
    credentials, 
    makeAuthenticatedRequest, 
    isConnected 
  } = useRealAuth();
  
  const [apiResponses, setApiResponses] = useState<Record<string, any>>({});
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});

  // GitHub Integration Functions
  const fetchGitHubRepos = async () => {
    if (!isConnected('github')) {
      toast.error('GitHub not connected');
      return;
    }

    setIsLoading(prev => ({ ...prev, github_repos: true }));
    try {
      const response = await makeAuthenticatedRequest('github', '/user/repos?per_page=10&sort=updated');
      const repos = await response.json();
      setApiResponses(prev => ({ ...prev, github_repos: repos }));
      toast.success(`Fetched ${repos.length} repositories`);
    } catch (error) {
      toast.error('Failed to fetch GitHub repositories');
    } finally {
      setIsLoading(prev => ({ ...prev, github_repos: false }));
    }
  };

  const fetchGitHubUser = async () => {
    if (!isConnected('github')) {
      toast.error('GitHub not connected');
      return;
    }

    setIsLoading(prev => ({ ...prev, github_user: true }));
    try {
      const response = await makeAuthenticatedRequest('github', '/user');
      const user = await response.json();
      setApiResponses(prev => ({ ...prev, github_user: user }));
      toast.success('Fetched GitHub user profile');
    } catch (error) {
      toast.error('Failed to fetch GitHub user');
    } finally {
      setIsLoading(prev => ({ ...prev, github_user: false }));
    }
  };

  // Google Integration Functions
  const fetchGoogleProfile = async () => {
    if (!isConnected('google')) {
      toast.error('Google not connected');
      return;
    }

    setIsLoading(prev => ({ ...prev, google_profile: true }));
    try {
      const response = await makeAuthenticatedRequest('google', '/oauth2/v1/userinfo');
      const profile = await response.json();
      setApiResponses(prev => ({ ...prev, google_profile: profile }));
      toast.success('Fetched Google profile');
    } catch (error) {
      toast.error('Failed to fetch Google profile');
    } finally {
      setIsLoading(prev => ({ ...prev, google_profile: false }));
    }
  };

  const fetchGoogleDriveFiles = async () => {
    if (!isConnected('google')) {
      toast.error('Google not connected');
      return;
    }

    setIsLoading(prev => ({ ...prev, google_drive: true }));
    try {
      const response = await makeAuthenticatedRequest('google', '/drive/v3/files?pageSize=10');
      const files = await response.json();
      setApiResponses(prev => ({ ...prev, google_drive: files }));
      toast.success(`Fetched ${files.files?.length || 0} files from Google Drive`);
    } catch (error) {
      toast.error('Failed to fetch Google Drive files');
    } finally {
      setIsLoading(prev => ({ ...prev, google_drive: false }));
    }
  };

  // Microsoft Integration Functions
  const fetchMicrosoftProfile = async () => {
    if (!isConnected('microsoft')) {
      toast.error('Microsoft not connected');
      return;
    }

    setIsLoading(prev => ({ ...prev, microsoft_profile: true }));
    try {
      const response = await makeAuthenticatedRequest('microsoft', '/v1.0/me');
      const profile = await response.json();
      setApiResponses(prev => ({ ...prev, microsoft_profile: profile }));
      toast.success('Fetched Microsoft profile');
    } catch (error) {
      toast.error('Failed to fetch Microsoft profile');
    } finally {
      setIsLoading(prev => ({ ...prev, microsoft_profile: false }));
    }
  };

  const fetchMicrosoftMails = async () => {
    if (!isConnected('microsoft')) {
      toast.error('Microsoft not connected');
      return;
    }

    setIsLoading(prev => ({ ...prev, microsoft_mails: true }));
    try {
      const response = await makeAuthenticatedRequest('microsoft', '/v1.0/me/messages?$top=10');
      const mails = await response.json();
      setApiResponses(prev => ({ ...prev, microsoft_mails: mails }));
      toast.success(`Fetched ${mails.value?.length || 0} emails`);
    } catch (error) {
      toast.error('Failed to fetch Microsoft emails');
    } finally {
      setIsLoading(prev => ({ ...prev, microsoft_mails: false }));
    }
  };

  // OpenAI Integration Functions
  const [openaiPrompt, setOpenaiPrompt] = useState('Tell me a joke about programming');
  
  const callOpenAI = async () => {
    if (!isConnected('openai')) {
      toast.error('OpenAI not connected');
      return;
    }

    if (!openaiPrompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsLoading(prev => ({ ...prev, openai_chat: true }));
    try {
      const response = await makeAuthenticatedRequest('openai', '/v1/chat/completions', {
        method: 'POST',
        body: JSON.stringify({
          model: 'gpt-3.5-turbo',
          messages: [{ role: 'user', content: openaiPrompt }],
          max_tokens: 150
        })
      });
      const result = await response.json();
      setApiResponses(prev => ({ ...prev, openai_chat: result }));
      toast.success('OpenAI response received');
    } catch (error) {
      toast.error('Failed to call OpenAI API');
    } finally {
      setIsLoading(prev => ({ ...prev, openai_chat: false }));
    }
  };

  // Anthropic Integration Functions
  const [anthropicPrompt, setAnthropicPrompt] = useState('Explain quantum computing in simple terms');
  
  const callAnthropic = async () => {
    if (!isConnected('anthropic')) {
      toast.error('Anthropic not connected');
      return;
    }

    if (!anthropicPrompt.trim()) {
      toast.error('Please enter a prompt');
      return;
    }

    setIsLoading(prev => ({ ...prev, anthropic_chat: true }));
    try {
      const response = await makeAuthenticatedRequest('anthropic', '/v1/messages', {
        method: 'POST',
        body: JSON.stringify({
          model: 'claude-3-sonnet-20240229',
          max_tokens: 150,
          messages: [{ role: 'user', content: anthropicPrompt }]
        })
      });
      const result = await response.json();
      setApiResponses(prev => ({ ...prev, anthropic_chat: result }));
      toast.success('Anthropic response received');
    } catch (error) {
      toast.error('Failed to call Anthropic API');
    } finally {
      setIsLoading(prev => ({ ...prev, anthropic_chat: false }));
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Code className="w-5 h-5" />
            Service Integrations & API Testing
          </CardTitle>
        </CardHeader>
      </Card>

      <Tabs defaultValue="github" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="github" className="flex items-center gap-2">
            <Github className="w-4 h-4" />
            GitHub
          </TabsTrigger>
          <TabsTrigger value="google" className="flex items-center gap-2">
            <GoogleLogo className="w-4 h-4" />
            Google
          </TabsTrigger>
          <TabsTrigger value="microsoft" className="flex items-center gap-2">
            <MicrosoftLogo className="w-4 h-4" />
            Microsoft
          </TabsTrigger>
          <TabsTrigger value="openai">OpenAI</TabsTrigger>
          <TabsTrigger value="anthropic">Anthropic</TabsTrigger>
          <TabsTrigger value="other">Other</TabsTrigger>
        </TabsList>

        {/* GitHub Tab */}
        <TabsContent value="github">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  GitHub Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={fetchGitHubUser}
                  disabled={!isConnected('github') || isLoading.github_user}
                  className="w-full"
                >
                  {isLoading.github_user ? 'Loading...' : 'Fetch User Profile'}
                </Button>
                
                {apiResponses.github_user && (
                  <div className="p-3 bg-muted rounded-md">
                    <div className="font-medium">{apiResponses.github_user.name}</div>
                    <div className="text-sm text-muted-foreground">{apiResponses.github_user.login}</div>
                    <div className="text-sm">{apiResponses.github_user.public_repos} public repos</div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  Repositories
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={fetchGitHubRepos}
                  disabled={!isConnected('github') || isLoading.github_repos}
                  className="w-full"
                >
                  {isLoading.github_repos ? 'Loading...' : 'Fetch Repositories'}
                </Button>
                
                {apiResponses.github_repos && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {apiResponses.github_repos.slice(0, 5).map((repo: any) => (
                      <div key={repo.id} className="p-2 bg-muted rounded-md">
                        <div className="font-medium text-sm">{repo.name}</div>
                        <div className="text-xs text-muted-foreground">{repo.description}</div>
                        <Badge variant="secondary" className="text-xs">
                          {repo.language}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Google Tab */}
        <TabsContent value="google">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Google Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={fetchGoogleProfile}
                  disabled={!isConnected('google') || isLoading.google_profile}
                  className="w-full"
                >
                  {isLoading.google_profile ? 'Loading...' : 'Fetch Profile'}
                </Button>
                
                {apiResponses.google_profile && (
                  <div className="p-3 bg-muted rounded-md">
                    <div className="font-medium">{apiResponses.google_profile.name}</div>
                    <div className="text-sm text-muted-foreground">{apiResponses.google_profile.email}</div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Folder className="w-4 h-4" />
                  Drive Files
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={fetchGoogleDriveFiles}
                  disabled={!isConnected('google') || isLoading.google_drive}
                  className="w-full"
                >
                  {isLoading.google_drive ? 'Loading...' : 'Fetch Drive Files'}
                </Button>
                
                {apiResponses.google_drive?.files && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {apiResponses.google_drive.files.slice(0, 5).map((file: any) => (
                      <div key={file.id} className="p-2 bg-muted rounded-md">
                        <div className="font-medium text-sm">{file.name}</div>
                        <Badge variant="secondary" className="text-xs">
                          {file.mimeType}
                        </Badge>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Microsoft Tab */}
        <TabsContent value="microsoft">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="w-4 h-4" />
                  Microsoft Profile
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={fetchMicrosoftProfile}
                  disabled={!isConnected('microsoft') || isLoading.microsoft_profile}
                  className="w-full"
                >
                  {isLoading.microsoft_profile ? 'Loading...' : 'Fetch Profile'}
                </Button>
                
                {apiResponses.microsoft_profile && (
                  <div className="p-3 bg-muted rounded-md">
                    <div className="font-medium">{apiResponses.microsoft_profile.displayName}</div>
                    <div className="text-sm text-muted-foreground">{apiResponses.microsoft_profile.mail}</div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  Recent Emails
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={fetchMicrosoftMails}
                  disabled={!isConnected('microsoft') || isLoading.microsoft_mails}
                  className="w-full"
                >
                  {isLoading.microsoft_mails ? 'Loading...' : 'Fetch Emails'}
                </Button>
                
                {apiResponses.microsoft_mails?.value && (
                  <div className="space-y-2 max-h-60 overflow-y-auto">
                    {apiResponses.microsoft_mails.value.slice(0, 5).map((email: any) => (
                      <div key={email.id} className="p-2 bg-muted rounded-md">
                        <div className="font-medium text-sm">{email.subject}</div>
                        <div className="text-xs text-muted-foreground">
                          From: {email.from?.emailAddress?.name}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* OpenAI Tab */}
        <TabsContent value="openai">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ChatCircle className="w-4 h-4" />
                OpenAI Chat Completion
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="openai-prompt">Prompt</Label>
                <Textarea
                  id="openai-prompt"
                  value={openaiPrompt}
                  onChange={(e) => setOpenaiPrompt(e.target.value)}
                  placeholder="Enter your prompt here..."
                  rows={3}
                />
              </div>
              
              <Button 
                onClick={callOpenAI}
                disabled={!isConnected('openai') || isLoading.openai_chat}
                className="w-full"
              >
                <Send className="w-4 h-4 mr-2" />
                {isLoading.openai_chat ? 'Generating...' : 'Send to OpenAI'}
              </Button>
              
              {apiResponses.openai_chat?.choices?.[0] && (
                <div className="p-3 bg-muted rounded-md">
                  <div className="font-medium text-sm mb-2">Response:</div>
                  <div className="text-sm">{apiResponses.openai_chat.choices[0].message.content}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Anthropic Tab */}
        <TabsContent value="anthropic">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <ChatCircle className="w-4 h-4" />
                Anthropic Claude
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="anthropic-prompt">Prompt</Label>
                <Textarea
                  id="anthropic-prompt"
                  value={anthropicPrompt}
                  onChange={(e) => setAnthropicPrompt(e.target.value)}
                  placeholder="Enter your prompt here..."
                  rows={3}
                />
              </div>
              
              <Button 
                onClick={callAnthropic}
                disabled={!isConnected('anthropic') || isLoading.anthropic_chat}
                className="w-full"
              >
                <Send className="w-4 h-4 mr-2" />
                {isLoading.anthropic_chat ? 'Generating...' : 'Send to Claude'}
              </Button>
              
              {apiResponses.anthropic_chat?.content?.[0] && (
                <div className="p-3 bg-muted rounded-md">
                  <div className="font-medium text-sm mb-2">Response:</div>
                  <div className="text-sm">{apiResponses.anthropic_chat.content[0].text}</div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Other Services Tab */}
        <TabsContent value="other">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>GitLab Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect to GitLab to access repositories, issues, and CI/CD pipelines.
                </p>
                <Badge variant="outline">Coming Soon</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Supabase Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect to Supabase for database operations and authentication.
                </p>
                <Badge variant="outline">Coming Soon</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Figma Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Access Figma designs, components, and team collaboration features.
                </p>
                <Badge variant="outline">Coming Soon</Badge>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Builder.io Integration</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-sm text-muted-foreground mb-4">
                  Connect to Builder.io for visual development and content management.
                </p>
                <Badge variant="outline">Coming Soon</Badge>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}