import { useMutation, useQueryClient } from '@tanstack/react-query';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import axiosInstance from '../utils/axios/axiosInstance';
import type { UpdateUserFormData } from '../pages/profile/EditProfileModal';

const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  const { mutateAsync: updateProfile, isPending: isUpdatingProfile } =
    useMutation({
      mutationFn: async (data: UpdateUserFormData) => {
        try {
          const res = await axiosInstance.put('/api/v1/users/update', data);
          return res.data;
        } catch (error) {
          if (error instanceof AxiosError) {
            toast.error(error.response?.data.error);
          }
        }
      },
      onSuccess: () => {
        toast.success('Profil zaktualizowany');
        Promise.all([
          queryClient.invalidateQueries({ queryKey: ['authUser'] }),
          queryClient.invalidateQueries({ queryKey: ['userProfile'] }),
        ]);
      },
    });
  return { updateProfile, isUpdatingProfile };
};
export default useUpdateProfile;
