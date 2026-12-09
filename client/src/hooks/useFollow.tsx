import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../utils/axios/axiosInstance';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';

const useFollow = () => {
  const queryClient = useQueryClient();
  const { mutate: follow, isPending: isFollowing } = useMutation({
    mutationFn: async (userId: string) => {
      try {
        const res = await axiosInstance.post(`/api/v1/users/follow/${userId}`);
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.error);
        }
      }
    },
    onSuccess: () => {
      Promise.all([
        queryClient.invalidateQueries({ queryKey: ['suggestedUsers'] }),
        queryClient.invalidateQueries({ queryKey: ['authUser'] }),
      ]);
    },
  });
  return { follow, isFollowing };
};

export default useFollow;
