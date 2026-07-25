import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAssets, getAsset, createAsset, updateAsset, deleteAsset, reformAsset, importExcel, exportExcel, exportPdf, type GetAssetsParams } from '@/api/assets';
import type { Actif } from '@/types/index';
import { toast } from 'sonner';

export const useAssets = (params?: GetAssetsParams) => {
  return useQuery({
    queryKey: ['assets', params],
    queryFn: () => getAssets(params),
  });
};

export const useAsset = (id: string) => {
  return useQuery({
    queryKey: ['asset', id],
    queryFn: () => getAsset(id),
    enabled: !!id,
  });
};

export const useCreateAsset = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: createAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Actif créé avec succès');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erreur lors de la création';
      toast.error(message);
    }
  });
};

export const useUpdateAsset = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Actif> }) => updateAsset(id, data),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['asset', variables.id] });
      toast.success('Actif mis à jour');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erreur lors de la mise à jour';
      toast.error(message);
    }
  });
};

export const useDeleteAsset = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: deleteAsset,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success('Actif supprimé');
    },
  });
};

export const useReformAsset = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: ({ id, notes }: { id: string; notes: string }) => reformAsset(id, notes),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      queryClient.invalidateQueries({ queryKey: ['asset', variables.id] });
      toast.success('Actif mis en réforme');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || 'Erreur lors de la mise en réforme';
      toast.error(message);
    }
  });
};

export const useImportExcel = () => {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: importExcel,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      toast.success(data.success || 'Importation réussie');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || "Erreur lors de l'importation";
      toast.error(message);
    }
  });
};

export const useExportExcel = () => {
  return useMutation({
    mutationFn: exportExcel,
    onSuccess: (blob: Blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `actifs_export_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Export Excel réussi');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || "Erreur lors de l'export";
      toast.error(message);
    }
  });
};

export const useExportPdf = () => {
  return useMutation({
    mutationFn: exportPdf,
    onSuccess: (blob: Blob) => {
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `actifs_export_${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      toast.success('Export PDF réussi');
    },
    onError: (error: any) => {
      const message = error.response?.data?.error || "Erreur lors de l'export";
      toast.error(message);
    }
  });
};
