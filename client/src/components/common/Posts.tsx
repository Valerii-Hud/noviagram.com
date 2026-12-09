import Post from './Post';
import PostSkeleton from '../skeletons/PostSkeleton';
import { useQuery } from '@tanstack/react-query';
import axiosInstance from '../../utils/axios/axiosInstance';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import type { Post as PostType } from '../../types/post.types';
import { useEffect } from 'react';

const Posts = ({
  feedType,
  userName,
}: {
  feedType: string;
  userName?: string;
}) => {
  const getPostEndpoint = () => {
    switch (feedType) {
      case 'all':
        return '/api/v1/posts/all';
      case 'following':
        return '/api/v1/posts/following';
      case 'userPosts':
        return `/api/v1/posts/user/${userName}`;
      case 'userLikedPosts':
        return `/api/v1/posts/likes/${userName}`;
      case 'userSavedPosts':
        return `/api/v1/posts/saves/${userName}`;
      case 'userRepostedPosts':
        return `/api/v1/posts/reposts/${userName}`;
      default:
        return '/api/v1/posts/all';
    }
  };

  const postEndpoint = getPostEndpoint();

  const {
    data: posts,
    isLoading,
    refetch,
    isRefetching,
  } = useQuery({
    queryKey: ['posts', feedType, userName],
    queryFn: async () => {
      try {
        const res = await axiosInstance.get(postEndpoint);
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
  });

  useEffect(() => {
    refetch();
  }, [feedType, refetch, userName]);

  return (
    <>
      {(isLoading || isRefetching) && (
        <div className="flex flex-col justify-center">
          <PostSkeleton />
          <PostSkeleton />
          <PostSkeleton />
        </div>
      )}
      {!(isLoading || isRefetching) && posts?.length === 0 && (
        <p className="text-center my-4">Brak postów</p>
      )}
      {!(isLoading || isRefetching) && posts && (
        <div>
          {posts.map((post: PostType) => (
            <Post key={post._id} post={post} />
          ))}
        </div>
      )}
    </>
  );
};
export default Posts;
