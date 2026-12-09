import NoviagramLogo from '../svgs/NoviagramLogo';

import { MdHomeFilled } from 'react-icons/md';
import { IoNotifications } from 'react-icons/io5';
import { Link } from 'react-router-dom';
import { BiLogOut } from 'react-icons/bi';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../utils/axios/axiosInstance';
import { AxiosError } from 'axios';
import toast from 'react-hot-toast';
import type { User } from '../../types/user.types';
import { FaPlus } from 'react-icons/fa';

const Sidebar = () => {
  const queryClient = useQueryClient();

  const { mutate: logout } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.post('/api/v1/auth/logout');
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] });
    },
  });

  const { data: authUser } = useQuery<User | null>({ queryKey: ['authUser'] });

  const handleLogout = (event: React.MouseEvent<SVGElement>) => {
    event.preventDefault();
    logout();
  };

  return (
    <div className=" md:flex-[2_2_0] md:w-20 max-w-52">
      <div className="fixed bottom-0 left-0 w-full h-20 flex flex-row justify-between border-t border-gray-700 md:sticky md:top-0 md:left-0 md:h-screen md:w-full md:flex-col md:border-t-0 md:border-r box-border z-50">
        {' '}
        <Link
          to="/"
          className="hidden md:flex justify-center md:justify-start items-center mt-10"
        >
          <NoviagramLogo className="px-2 w-12 h-12 rounded-full fill-white hover:bg-stone-900" />
          <span className="hidden font-semibold text-grey-200 md:block ">
            Noviagram
          </span>
        </Link>
        <div className="flex-1 flex items-center">
          {' '}
          <ul className="flex h-full flex-row md:flex-col gap-5 md:gap-3 w-full justify-center bg-stone-900  border border-gray-800 md:bg-transparent md:border-none">
            <li className="flex justify-center md:justify-start">
              <Link
                to="/"
                className="flex gap-3 items-center hover:bg-stone-900 transition-all rounded-full duration-300 py-2 pl-2 pr-4 max-w-fit cursor-pointer"
              >
                <MdHomeFilled className="w-8 h-8" />
                <span className="text-lg hidden md:block">Strona główna</span>
              </Link>
            </li>
            <li className="flex justify-center md:justify-start">
              <Link
                to="/notifications"
                className="flex gap-3 items-center hover:bg-stone-900 transition-all rounded-full duration-300 py-2 pl-2 pr-4 max-w-fit cursor-pointer"
              >
                <IoNotifications className="w-6 h-6" />
                <span className="text-lg hidden md:block">Powiadomienia</span>
              </Link>
            </li>
            <li className="flex justify-center md:justify-start">
              <Link
                to={`/posts/create`}
                className="flex gap-3 items-center hover:bg-stone-900 transition-all rounded-full duration-300 py-2 pl-2 pr-4 max-w-fit cursor-pointer"
              >
                <FaPlus className="w-6 h-6" />
                <span className="text-lg hidden md:block">Nowy post</span>
              </Link>
            </li>
          </ul>
        </div>
        {authUser && (
          <Link
            to={`/profile/${authUser.userName}`}
            className=" hidden mb-10 md:flex gap-2 items-start transition-all duration-300 hover:bg-[#181818] py-2 px-4 rounded-full"
          >
            <div className="avatar hidden md:inline-flex">
              <div className="w-8 rounded-full">
                <img
                  src={authUser?.profileImage || '/avatar-placeholder.png'}
                />
              </div>
            </div>
            <div className="flex justify-between flex-1">
              <div className="hidden md:block">
                <p className="text-white font-bold text-sm w-20 truncate">
                  {authUser?.fullName}
                </p>
                <p className="text-slate-500 text-sm">@{authUser?.userName}</p>
              </div>
              <BiLogOut
                className="w-5 h-5 cursor-pointer"
                onClick={handleLogout}
              />
            </div>
          </Link>
        )}
      </div>
    </div>
  );
};
export default Sidebar;
