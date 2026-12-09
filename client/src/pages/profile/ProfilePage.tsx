import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link, useParams } from 'react-router-dom';

import Posts from '../../components/common/Posts';
import ProfileHeaderSkeleton from '../../components/skeletons/ProfileHeaderSkeleton';
import EditProfileModal from './EditProfileModal';
import { MdOutlineVerified } from 'react-icons/md';

import { FaArrowLeft } from 'react-icons/fa6';
import { IoCalendarOutline } from 'react-icons/io5';
import { FaLink } from 'react-icons/fa';
import { MdEdit } from 'react-icons/md';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../../utils/axios/axiosInstance';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { formatMemberSinceDate } from '../../utils/date_formating';
import useFollow from '../../hooks/useFollow';
import type { User } from '../../types/user.types';
import useUpdateProfile from '../../hooks/useUpdateProfile';
import type { Post } from '../../types/post.types';

type FeedType =
  'userPosts' | 'userLikedPosts' | 'userSavedPosts' | 'userRepostedPosts';
type ImageType = 'coverImage' | 'profileImage';

const ProfilePage = () => {
  const [coverImage, setCoverImage] = useState<string | null>(null);
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [feedType, setFeedType] = useState<FeedType>('userPosts');

  const { data: authUser } = useQuery<User | null>({
    queryKey: ['authUser'],
  });

  const coverImgRef = useRef<HTMLInputElement>(null);
  const profileImgRef = useRef<HTMLInputElement>(null);

  const { follow, isFollowing } = useFollow();

  const { userName } = useParams();
  const { data: posts } = useQuery<Post[]>({
    queryKey: ['posts', 'userPosts', userName],
  });
  const isMyProfile: boolean = authUser?.userName === userName;

  const {
    data: user,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['userProfile'],
    queryFn: async () => {
      try {
        const res = await axiosInstance.get(
          `/api/v1/users/profile/${userName}`
        );
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.error);
        }
      }
    },
  });

  useEffect(() => {
    refetch();
  }, [userName, refetch]);

  const handleImgChange = (
    e: ChangeEvent<HTMLInputElement>,
    state: ImageType
  ): void => {
    const file = e.target.files?.[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === 'string') {
          if (state === 'coverImage') {
            setCoverImage(reader.result);
          }

          if (state === 'profileImage') {
            setProfileImage(reader.result);
          }
        }
      };

      reader.readAsDataURL(file);
    }
  };

  const { updateProfile, isUpdatingProfile } = useUpdateProfile();

  return (
    <>
      <div className="flex-[4_4_0] border-r border-gray-700 min-h-screen">
        {(isLoading || isRefetching) && <ProfileHeaderSkeleton />}

        {!(isLoading || isRefetching) && !user && (
          <p className="text-center text-lg mt-4">Nie znaleziono użytkownika</p>
        )}

        <div className="flex flex-col">
          {!(isLoading || isRefetching) && user && (
            <>
              <div className="flex gap-10 px-4 py-2 items-center">
                <Link to="/">
                  <FaArrowLeft className="w-4 h-4" />
                </Link>

                <div className="flex flex-col">
                  <p className="font-bold text-lg">{user.fullName}</p>

                  <span className="text-sm text-slate-500">
                    {posts?.length} posty
                  </span>
                </div>
              </div>

              <div className="relative group/cover">
                <img
                  src={coverImage || user.coverImage || '/cover.png'}
                  className="h-52 w-full object-cover"
                  alt="cover image"
                />

                {isMyProfile && (
                  <div
                    className="absolute top-2 right-2 rounded-full p-2 bg-gray-800 bg-opacity-75 cursor-pointer opacity-0 group-hover/cover:opacity-100 transition duration-200"
                    onClick={() => coverImgRef.current?.click()}
                  >
                    <MdEdit className="w-5 h-5 text-white" />
                  </div>
                )}

                <input
                  type="file"
                  accept="image/*"
                  hidden
                  ref={coverImgRef}
                  onChange={(e) => handleImgChange(e, 'coverImage')}
                />

                <input
                  type="file"
                  accept="image/*"
                  hidden
                  ref={profileImgRef}
                  onChange={(e) => handleImgChange(e, 'profileImage')}
                />

                <div className="avatar absolute -bottom-16 left-4">
                  <div className="w-32 rounded-full relative group/avatar">
                    <img
                      src={
                        profileImage ||
                        user.profileImage ||
                        '/avatar-placeholder.png'
                      }
                      alt="Profile avatar"
                    />

                    <div className="absolute top-5 right-3 p-1 bg-primary rounded-full group-hover/avatar:opacity-100 opacity-0 cursor-pointer">
                      {isMyProfile && (
                        <MdEdit
                          className="w-4 h-4 text-white"
                          onClick={() => profileImgRef.current?.click()}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex justify-end px-4 mt-5">
                {isMyProfile && authUser && (
                  <EditProfileModal authUser={authUser} />
                )}

                {!isMyProfile && (
                  <button
                    className="btn btn-outline rounded-full btn-sm"
                    onClick={() => follow(user._id)}
                  >
                    {!isFollowing &&
                    authUser &&
                    authUser.following.includes(user?._id)
                      ? 'Odobserwować'
                      : 'Zaobserwować'}
                  </button>
                )}

                {(coverImage || profileImage) && (
                  <button
                    className="btn btn-primary rounded-full btn-sm text-white px-4 ml-2"
                    onClick={async () => {
                      await updateProfile({
                        coverImage: coverImage || '',
                        profileImage: profileImage || '',
                      });
                      setProfileImage(null);
                      setCoverImage(null);
                    }}
                  >
                    {isUpdatingProfile ? 'Updating...' : 'Update'}
                  </button>
                )}
              </div>

              <div className="flex flex-col gap-4 mt-14 px-4">
                <div className="flex flex-col">
                  <span className="font-bold text-lg flex items-center gap-1">
                    <span>{user.fullName} </span>
                    {user.isVerified && (
                      <span>
                        <MdOutlineVerified className="text-xl text-blue-400" />
                      </span>
                    )}
                  </span>

                  <span className="text-sm text-slate-500 ">
                    @{user.userName}
                  </span>

                  <span className="text-sm my-1">{user.bio}</span>
                </div>

                <div className="flex gap-2 flex-wrap">
                  {user.link && (
                    <div className="flex gap-1 items-center">
                      <FaLink className="w-3 h-3 text-slate-500" />

                      <a
                        href={user.link}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sm text-blue-500 hover:underline"
                      >
                        {user.link.replace(/^https?:\/\//, '')}
                      </a>
                    </div>
                  )}

                  <div className="flex gap-2 items-center">
                    <IoCalendarOutline className="w-4 h-4 text-slate-500" />

                    <span className="text-sm text-slate-500">
                      {formatMemberSinceDate(user?.createdAt)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <div className="flex gap-1 items-center">
                    <span className="font-bold text-xs">
                      {user.following.length}
                    </span>

                    <span className="text-slate-500 text-xs">Obserwowanie</span>
                  </div>

                  <div className="flex gap-1 items-center">
                    <span className="font-bold text-xs">
                      {user.followers.length}
                    </span>

                    <span className="text-slate-500 text-xs">Obserwatorzy</span>
                  </div>
                </div>
              </div>

              <div className="flex w-full border-b border-gray-700 mt-4">
                <div
                  className="flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 relative cursor-pointer"
                  onClick={() => setFeedType('userPosts')}
                >
                  Posty
                  {feedType === 'userPosts' && (
                    <div className="absolute bottom-0 w-10 h-1 rounded-full bg-primary" />
                  )}
                </div>

                <div
                  className="flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 relative cursor-pointer"
                  onClick={() => setFeedType('userLikedPosts')}
                >
                  Polubione
                  {feedType === 'userLikedPosts' && (
                    <div className="absolute bottom-0 w-10 h-1 rounded-full bg-primary" />
                  )}
                </div>
                <div
                  className="flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 relative cursor-pointer"
                  onClick={() => setFeedType('userRepostedPosts')}
                >
                  Reposty
                  {feedType === 'userRepostedPosts' && (
                    <div className="absolute bottom-0 w-10 h-1 rounded-full bg-primary" />
                  )}
                </div>
                {isMyProfile && (
                  <div
                    className="flex justify-center flex-1 p-3 hover:bg-secondary transition duration-300 relative cursor-pointer"
                    onClick={() => setFeedType('userSavedPosts')}
                  >
                    Zapisane
                    {feedType === 'userSavedPosts' && (
                      <div className="absolute bottom-0 w-10 h-1 rounded-full bg-primary" />
                    )}
                  </div>
                )}
              </div>
            </>
          )}

          <Posts feedType={feedType} userName={userName} />
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
