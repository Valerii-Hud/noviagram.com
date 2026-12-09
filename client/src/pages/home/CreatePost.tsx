import { CiImageOn } from 'react-icons/ci';
import { BsEmojiSmileFill } from 'react-icons/bs';
import { useRef, useState } from 'react';
import { IoCloseSharp } from 'react-icons/io5';
import { useMutation, useQuery } from '@tanstack/react-query';
import type { User } from '../../types/user.types';
import axiosInstance from '../../utils/axios/axiosInstance';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import EmojiPicker from 'emoji-picker-react';
import type { EmojiClickData } from 'emoji-picker-react';
import { GifPicker, Theme } from 'gif-picker-react';
import { Klipy } from 'gif-picker-react/providers/klipy';
import { HiGif } from 'react-icons/hi2';

const CreatePost = () => {
  const [text, setText] = useState<string>('');
  const [tags, setTags] = useState<string>('');
  const [image, setImage] = useState<string | null>(null);

  const imageRef = useRef<HTMLInputElement>(null);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGifPicker, setShowGifPicker] = useState(false);
  const [selectedGif, setSelectedGif] = useState('');
  const { data: authUser } = useQuery<User | null>({ queryKey: ['authUser'] });
  const { mutate: createPost, isPending: isPosting } = useMutation({
    mutationFn: async ({
      text,
      image,
      tags,
    }: {
      text: string;
      image: string | null;
      tags: string[];
    }) => {
      try {
        const res = await axiosInstance.post('/api/v1/posts/create', {
          text,
          image,
          tags,
          gif: selectedGif,
        });
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.error);
        }
      }
    },
    onSuccess: () => {
      setText('');
      setImage(null);
      setTags('');
    },
  });

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    const tagsArray: string[] = tags
      .split(',')
      .map((t) => t.trim())
      .filter((t) => t.length > 0);

    createPost({ text, image, tags: tagsArray });
  };

  const handleImgChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];

    if (file) {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImage(reader.result);
        }
      };

      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImg = (): void => {
    setImage(null);

    if (imageRef.current) {
      imageRef.current.value = '';
    }
  };
  const handleEmojiClick = (emojiData: EmojiClickData) => {
    setText((prev) => prev + emojiData.emoji);
  };
  const gifProvider = Klipy(import.meta.env.VITE_KLIPY_API_KEY);

  return (
    <>
      <div className="flex p-4 items-start gap-4 border-b border-gray-700">
        <div className="avatar">
          <div className="w-8 rounded-full mt-1">
            <img
              src={authUser?.profileImage || '/avatar-placeholder.png'}
              alt="Profile"
            />
          </div>
        </div>

        <form className="flex flex-col gap-2 w-full" onSubmit={handleSubmit}>
          <textarea
            className="textarea w-full pr-4 pt-4 text-lg  focus:outline-none border-gray-800"
            placeholder="Co nowego?!"
            id="newPost"
            value={text}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setText(e.target.value)
            }
          />
          <textarea
            className="textarea w-full  pr-4 pt-4 text-lg focus:outline-none border-gray-800 mt-2"
            placeholder="Tagi"
            id="tags"
            value={tags}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) =>
              setTags(e.target.value)
            }
          />
          {image && (
            <div className="relative w-72 mx-auto">
              <IoCloseSharp
                className="absolute top-0 right-0 text-white bg-gray-800 rounded-full w-5 h-5 cursor-pointer"
                onClick={handleRemoveImg}
              />

              <img
                src={image}
                alt="Preview"
                className="w-full mx-auto h-72 object-contain rounded"
              />
            </div>
          )}

          <div className="flex justify-between border-t py-2 border-t-gray-700">
            <div className="flex gap-1 items-center">
              <CiImageOn
                className="fill-primary w-6 h-6 cursor-pointer"
                onClick={() => imageRef.current?.click()}
              />

              <BsEmojiSmileFill
                className="fill-primary w-5 h-5 cursor-pointer"
                onClick={() => setShowEmojiPicker((prev) => !prev)}
              />
              <HiGif
                className="fill-primary w-5 h-5 cursor-pointer"
                onClick={() => setShowGifPicker((prev) => !prev)}
              />
            </div>

            <input
              type="file"
              accept="image/*"
              hidden
              ref={imageRef}
              onChange={handleImgChange}
            />

            <button
              type="submit"
              className="btn btn-primary rounded-full btn-sm text-white px-4"
              disabled={isPosting}
            >
              {isPosting ? 'Ładowanie...' : 'Utwórz'}
            </button>
          </div>
        </form>
      </div>{' '}
      <div className="flex justify-center mt-10">
        {showEmojiPicker && (
          <div className="">
            <EmojiPicker onEmojiClick={handleEmojiClick} theme="dark" />
          </div>
        )}
        {showGifPicker && (
          <GifPicker
            provider={gifProvider}
            theme={Theme.DARK}
            onGifClick={(gif) => {
              setSelectedGif(gif.imageUrl);
              setShowGifPicker(false);
            }}
          />
        )}
      </div>
    </>
  );
};

export default CreatePost;
