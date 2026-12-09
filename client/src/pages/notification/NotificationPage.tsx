import { Link } from 'react-router-dom';
import LoadingSpinner from '../../components/common/LoadingSpinner';

import { IoSettingsOutline } from 'react-icons/io5';
import { FaUser } from 'react-icons/fa';
import { FaHeart } from 'react-icons/fa6';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../utils/axios/axiosInstance';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import type { Notification } from '../../types/post.types';

const NotificationPage = () => {
  const queryClient = useQueryClient();
  const { data: notifications, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: async () => {
      try {
        const res = axiosInstance.get('/api/v1/notifications/all');
        return (await res).data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.error);
        }
      }
    },
  });

  const { mutate: deleteNotificationsMutate, isPending: isDeleting } =
    useMutation({
      mutationFn: async () => {
        try {
          const res = axiosInstance.delete('/api/v1/notifications/all');
          return (await res).data;
        } catch (error) {
          if (error instanceof AxiosError) {
            toast.error(error.response?.data.error);
          }
        }
      },
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['notifications'] });
      },
    });

  const deleteNotifications = () => {
    if (isDeleting) return;
    deleteNotificationsMutate();
  };

  return (
    <>
      <div className="flex-[4_4_0] md:border-l border-r border-gray-700 min-h-screen ">
        <div className="flex justify-between items-center p-4 border-b border-gray-700">
          <p className="font-bold">Powiadomienia</p>
          <div className="dropdown dropdown-left ">
            <div tabIndex={0} role="button" className="m-1">
              <IoSettingsOutline className="w-4" />
            </div>
            <ul
              tabIndex={0}
              className="dropdown-content  menu p-2 shadow bg-base-100 rounded-box w-52 z-50"
            >
              <li>
                <a onClick={deleteNotifications}>
                  Usuń wszystkie powiadomienia
                </a>
              </li>
            </ul>
          </div>
        </div>
        {isLoading && (
          <div className="flex justify-center h-full items-center">
            <LoadingSpinner size="lg" />
          </div>
        )}
        {notifications?.length === 0 && (
          <div className="text-center p-4 font-bold">Brak powiadomień</div>
        )}
        {notifications?.map((notification: Notification) => (
          <div className="border-b border-gray-700" key={notification._id}>
            <div className="flex gap-2 p-4">
              {notification.type === 'follow' && (
                <FaUser className="w-7 h-7 text-primary" />
              )}
              {notification.type === 'like' && (
                <FaHeart className="w-7 h-7 text-red-500" />
              )}
              <Link
                to={`/profile/${notification.from.userName}`}
                className="flex gap-2 items-center"
              >
                <div className="avatar">
                  <div className="w-8 rounded-full">
                    <img
                      src={
                        notification.from.profileImage ||
                        '/avatar-placeholder.png'
                      }
                    />
                  </div>
                </div>
                <div className="flex gap-1">
                  <span className="font-bold">
                    @{notification.from.userName}
                  </span>{' '}
                  {notification.type === 'follow'
                    ? 'zaobserwowałem cię'
                    : 'polubił(a) Twój post'}
                </div>
              </Link>
            </div>
          </div>
        ))}
      </div>
    </>
  );
};
export default NotificationPage;
