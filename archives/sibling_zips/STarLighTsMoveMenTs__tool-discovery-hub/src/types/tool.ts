export interface InstallCmd {
  kind: string;
  cmd: string;
}

export interface DownloadAsset {
  file: string;
  url: string;
  kind: string;
}

export interface Tool {
  slug: string;
  name: string;
  category: string;
  categoryLabel: string;
  description: string;
  homepage: string | null;
  homepageStatus: number | null;
  repoUrl: string | null;
  repoHost: string | null;
  stars: number | null;
  language: string | null;
  license: string | null;
  licenseName: string | null;
  ossStatus: string | null;
  isOpenSource: boolean;
  priceTier: string | null;
  priceEntry: string | null;
  pricingUrl: string | null;
  selfHosting: string | null;
  latestRelease: string | null;
  dockerPull: string | null;
  dockerRegistry: string | null;
  dockerVerified: boolean | null;
  installs: InstallCmd[];
  downloads: DownloadAsset[];
  hasAppImage: boolean;
  verified: {
    homepage: boolean;
    repo: boolean;
    docker: boolean;
    pricingPage: boolean;
  };
}
