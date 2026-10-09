import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { blink } from '@/lib/blink';

// --- HPC Cluster Hooks ---

export function useHpcCluster() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['hpc_cluster'],
    queryFn: async () => {
      return await blink.db.hpcCluster.list({
        orderBy: { lastSync: 'desc' },
      });
    },
  });

  const create = useMutation({
    mutationFn: async (data: { nodeName: string; location?: string }) => {
      return await blink.db.hpcCluster.create(data);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['hpc_cluster'] }),
  });

  const update = useMutation({
    mutationFn: async ({ id, ...data }: { id: string; status?: string; cpuUsage?: number; gpuFlux?: number; ramFlow?: number; storageVault?: number }) => {
      return await blink.db.hpcCluster.update(id, data);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['hpc_cluster'] }),
  });

  return { ...query, create, update };
}

// --- Matrix Nodes Hooks ---

export function useMatrixNodes() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['matrix_nodes'],
    queryFn: async () => {
      return await blink.db.matrixNodes.list();
    },
  });

  const create = useMutation({
    mutationFn: async (data: { name: string; type: string; lat: number; lng: number; metadata?: string }) => {
      return await blink.db.matrixNodes.create(data);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['matrix_nodes'] }),
  });

  return { ...query, create };
}

// --- Wish Archive Hooks ---

export function useWishArchive() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['wish_archive'],
    queryFn: async () => {
      return await blink.db.wishArchive.list({
        orderBy: { createdAt: 'desc' },
      });
    },
  });

  const create = useMutation({
    mutationFn: async (data: { title: string; description?: string; priority?: number }) => {
      return await blink.db.wishArchive.create(data);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wish_archive'] }),
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return await blink.db.wishArchive.update(id, { status });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wish_archive'] }),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      return await blink.db.wishArchive.delete(id);
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wish_archive'] }),
  });

  return { ...query, create, updateStatus, remove };
}

// --- HCOS Actions ---

export function useHcosActions() {
  const queryClient = useQueryClient();
  const { create: createNode } = useMatrixNodes();
  const { create: createHpc } = useHpcCluster();
  const { create: createWish } = useWishArchive();

  const initDemoData = async () => {
    // Demo Matrix Nodes
    const demoNodes = [
      { id: 'n1', name: 'Berlin Core', type: 'High-Flux Hub', lat: 52.52, lng: 13.405 },
      { id: 'n2', name: 'Neo Tokyo', type: 'Neural Gateway', lat: 35.676, lng: 139.65 },
      { id: 'n3', name: 'Silicon Valley', type: 'Compute Cluster', lat: 37.338, lng: -121.88 },
      { id: 'n4', name: 'São Paulo', type: 'Data Vault', lat: -23.55, lng: -46.633 },
      { id: 'n5', name: 'Sydney Port', type: 'Marine Link', lat: -33.868, lng: 151.209 },
    ];

    for (const node of demoNodes) {
      await createNode.mutateAsync(node);
    }

    // Demo HPC Nodes
    const demoHpc = [
      { id: 'h1', nodeName: 'Q-Core 01', status: 'active', cpuUsage: 45, gpuFlux: 88, ramFlow: 32, storageVault: 12, location: 'Berlin' },
      { id: 'h2', nodeName: 'Aether-Link', status: 'active', cpuUsage: 12, gpuFlux: 42, ramFlow: 88, storageVault: 95, location: 'Neo Tokyo' },
    ];

    for (const hpc of demoHpc) {
      await createHpc.mutateAsync(hpc);
    }

    // Demo Wishes
    const demoWishes = [
      { id: 'w1', title: 'Global Neural Sync', description: 'Synchronize all nodes at 100% flux', priority: 5, status: 'pending' },
      { id: 'w2', title: 'Secure Deep-Sea Links', description: 'Encrypt all underwater data cables', priority: 3, status: 'in_progress' },
    ];

    for (const wish of demoWishes) {
      await createWish.mutateAsync(wish);
    }
  };

  return { initDemoData };
}