import { FaRegComment } from 'react-icons/fa';
import { FaHeartBroken } from 'react-icons/fa';
import { FaRegHeart } from 'react-icons/fa';
import { FaRegBookmark } from 'react-icons/fa6';
import { FaTrash } from 'react-icons/fa';
import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import type { Post as PostType } from '../../types/post.types';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { User } from '../../types/user.types';
import axiosInstance from '../../utils/axios/axiosInstance';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import LoadingSpinner from './LoadingSpinner';
import { formatPostDate } from '../../utils/date_formating';
import { MdOutlineRepeat, MdOutlineVerified } from 'react-icons/md';

const Post = ({ post }: { post: PostType }) => {
  const [comment, setComment] = useState('');
  const { data: authUser } = useQuery<User | null>({ queryKey: ['authUser'] });
  const queryClient = useQueryClient();

  const { mutate: deletePost, isPending: isDeleting } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.delete(`/api/v1/posts/${post._id}`);
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });

  const { mutate: likePost, isPending: isLiking } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.post(
          `/api/v1/posts/counter/${post._id}`,
          {
            type: 'like',
          }
        );
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: ({ postUpdatedCounter }) => {
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old: PostType[]) => {
        return old.map((p) => {
          if (p._id === post._id) {
            return { ...p, likes: postUpdatedCounter };
          }
          return p;
        });
      });
    },
  });

  const { mutate: dislikePost, isPending: isDisliking } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.post(
          `/api/v1/posts/counter/${post._id}`,
          {
            type: 'dislike',
          }
        );
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: ({ postUpdatedCounter }) => {
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old: PostType[]) => {
        return old.map((p) => {
          if (p._id === post._id) {
            return { ...p, dislikes: postUpdatedCounter };
          }
          return p;
        });
      });
    },
  });

  const { mutate: commentPost, isPending: isCommenting } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.post(
          `/api/v1/posts/comment/${post._id}`,
          {
            text: comment,
          }
        );
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: ({ comments }) => {
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old: PostType[]) => {
        return old.map((p) => {
          if (p._id === post._id) {
            return { ...p, comments };
          }
          return p;
        });
      });
    },
  });

  const { mutate: savePost, isPending: isSaving } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.post(
          `/api/v1/posts/counter/${post._id}`,
          {
            type: 'save',
          }
        );
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: ({ postUpdatedCounter }) => {
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old: PostType[]) => {
        return old.map((p) => {
          if (p._id === post._id) {
            return { ...p, saves: postUpdatedCounter };
          }
          return p;
        });
      });
    },
  });

  const { mutate: repostPost, isPending: isReposting } = useMutation({
    mutationFn: async () => {
      try {
        const res = await axiosInstance.post(
          `/api/v1/posts/counter/${post._id}`,
          {
            type: 'repost',
          }
        );
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.message);
        }
      }
    },
    onSuccess: ({ postUpdatedCounter }) => {
      queryClient.setQueriesData({ queryKey: ['posts'] }, (old: PostType[]) => {
        return old.map((p) => {
          if (p._id === post._id) {
            return { ...p, reposts: postUpdatedCounter };
          }
          return p;
        });
      });
    },
  });

  const postOwner = post.user;
  const isLiked = post.likes?.includes(authUser?._id ?? '') ?? false;
  const isDisliked = post.dislikes?.includes(authUser?._id ?? '') ?? false;
  const isSaved = post.saves?.includes(authUser?._id ?? '') ?? false;
  const isReposted = post.reposts?.includes(authUser?._id ?? '') ?? false;
  const isMyPost = authUser?._id === post.user._id;

  const formattedDate = formatPostDate(post.createdAt);

  const handleDeletePost = () => {
    if (isDeleting) return;
    deletePost();
  };

  const handlePostComment = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isCommenting) return;
    commentPost();
  };

  const handleLikePost = () => {
    if (isLiking) return;
    likePost();
  };

  const handleDislikePost = () => {
    if (isDisliking) return;
    dislikePost();
  };

  const handleSavePost = () => {
    if (isSaving) return;
    savePost();
  };

  const handleRepostPost = () => {
    if (isReposting) return;
    console.log(`post: ${post._id}`);
    repostPost();
  };

  const tagsToShow = post.tags?.slice(0, 5);

  return (
    <>
      <div className="flex gap-2 items-start p-4 border-b border-gray-700">
        <div className="avatar">
          <Link
            to={`/profile/${postOwner.userName}`}
            className="w-8 rounded-full overflow-hidden"
          >
            <img src={postOwner.profileImage || '/avatar-placeholder.png'} />
          </Link>
        </div>
        <div className="flex flex-col flex-1">
          <div className="flex gap-2 items-center">
            <Link
              to={`/profile/${postOwner.userName}`}
              className="font-bold flex items-center gap-1"
            >
              {postOwner.fullName}
              {postOwner.isVerified && (
                <span>
                  <MdOutlineVerified className="text-xl text-blue-400" />
                </span>
              )}
            </Link>
            <span className="text-gray-700 flex gap-1 text-sm">
              <Link to={`/profile/${postOwner.userName}`}>
                @{postOwner.userName}
              </Link>
              <span>·</span>
              <span>{formattedDate}</span>
            </span>
            {isMyPost && (
              <span className="flex justify-end flex-1">
                {isDeleting ? (
                  <LoadingSpinner size="sm" />
                ) : (
                  <FaTrash
                    className="cursor-pointer hover:text-red-500"
                    onClick={handleDeletePost}
                  />
                )}
              </span>
            )}
          </div>
          <div className="flex flex-col gap-3 overflow-hidden">
            <span>{post.text}</span>
            {post.image && (
              <img
                src={post.image}
                className="h-80 object-contain rounded-lg border border-gray-700"
                alt=""
              />
            )}
          </div>
          <div className="flex flex-col gap-3 overflow-hidden">
            {post.gif && (
              <img
                src={post.gif}
                className="h-80 object-contain rounded-lg border border-gray-700"
                alt=""
              />
            )}
          </div>

          <div className="flex justify-between mt-3">
            <div className="flex gap-4 items-center w-2/3 justify-between">
              <div
                className="flex gap-1 items-center group cursor-pointer"
                onClick={handleLikePost}
              >
                {isLiking && <LoadingSpinner size="sm" />}
                {!isLiked && !isLiking && (
                  <FaRegHeart className="w-4 h-4 cursor-pointer text-slate-500 group-hover:text-pink-500" />
                )}
                {isLiked && !isLiking && (
                  <FaRegHeart className="w-4 h-4 cursor-pointer text-pink-500 " />
                )}

                <span
                  className={`text-sm  group-hover:text-pink-500 ${
                    isLiked ? 'text-pink-500' : 'text-slate-500'
                  }`}
                >
                  {post.likes?.length}
                </span>
              </div>
              <div
                className="flex gap-1 items-center group cursor-pointer"
                onClick={handleDislikePost}
              >
                {isDisliking && <LoadingSpinner size="sm" />}
                {!isDisliked && !isDisliking && (
                  <FaHeartBroken className="w-4 h-4 cursor-pointer text-slate-500 group-hover:text-pink-500" />
                )}
                {isDisliked && !isDisliking && (
                  <FaHeartBroken className="w-4 h-4 cursor-pointer text-pink-500 " />
                )}

                <span
                  className={`text-sm  group-hover:text-pink-500 ${
                    isDisliked ? 'text-pink-500' : 'text-slate-500'
                  }`}
                >
                  {post.dislikes?.length}
                </span>
              </div>
              <div
                className="flex gap-1 items-center cursor-pointer group"
                onClick={() => {
                  const modal = document.getElementById(
                    'comments_modal' + post._id
                  ) as HTMLDialogElement | null;
                  modal?.showModal();
                }}
              >
                <FaRegComment className="w-4 h-4  text-slate-500 group-hover:text-sky-400" />
                <span className="text-sm text-slate-500 group-hover:text-sky-400">
                  {post.comments?.length}
                </span>
              </div>
              <dialog
                id={`comments_modal${post._id}`}
                className="modal border-none outline-none"
              >
                <div className="modal-box rounded border border-gray-600">
                  <h3 className="font-bold text-lg mb-4">Komentarze</h3>
                  <div className="flex flex-col gap-3 max-h-60 overflow-auto">
                    {post.comments?.length === 0 && (
                      <p className="text-sm text-slate-500">Brak komentarzy</p>
                    )}
                    {post.comments?.map((comment) => (
                      <div key={comment._id} className="flex gap-2 items-start">
                        <div className="avatar">
                          <div className="w-8 rounded-full">
                            <img
                              src={
                                comment.user.profileImage ||
                                '/avatar-placeholder.png'
                              }
                            />
                          </div>
                        </div>
                        <div className="flex flex-col">
                          <div className="flex items-center gap-1">
                            <span className="font-bold flex items-center gap-1">
                              {comment.user.fullName}
                              {comment.user.isVerified && (
                                <span>
                                  <MdOutlineVerified className="text-xl text-blue-400" />
                                </span>
                              )}
                            </span>
                            <span className="text-gray-700 text-sm">
                              @{comment.user.userName}
                            </span>
                          </div>
                          <div className="text-sm">{comment.text}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                  <form
                    className="flex gap-2 items-center mt-4 border-t border-gray-600 pt-2"
                    onSubmit={handlePostComment}
                  >
                    <textarea
                      className="textarea w-full p-2 rounded-xl text-md resize-none border  focus:outline-none  border-gray-800"
                      placeholder="Dodaj komentarz..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <button className="btn btn-primary rounded-full btn-sm text-white px-4">
                      {isCommenting ? (
                        <span className="loading loading-spinner loading-md"></span>
                      ) : (
                        'Post'
                      )}
                    </button>
                  </form>
                </div>
                <form method="dialog" className="modal-backdrop">
                  <button className="outline-none">close</button>
                </form>
              </dialog>
            </div>
            <div
              className="flex w-1/3 justify-end gap-2 items-center"
              onClick={handleRepostPost}
            >
              <MdOutlineRepeat
                className={`w-5 h-5  cursor-pointer  hover:text-blue-500 ${isReposted ? 'text-blue-500' : 'text-slate-500'}`}
              />
            </div>
            <div
              className="flex w-1/3 justify-end gap-2 items-center"
              onClick={handleSavePost}
            >
              <FaRegBookmark
                className={`w-4 h-4  cursor-pointer  hover:text-green-500 ${isSaved ? 'text-green-500' : 'text-slate-500'}`}
              />
            </div>
          </div>
          <div className="flex gap-2 mt-4 flex-wrap text-xs">
            {tagsToShow?.map((tag) => (
              <div
                className="border rounded-xl border-gray-600 px-2 py-1"
                key={tag}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};
export default Post;
