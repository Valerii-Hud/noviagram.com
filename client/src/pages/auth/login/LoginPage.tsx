import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';
import { Link } from 'react-router-dom';

import NoviagramLogo from '../../../components/svgs/NoviagramLogo';

import { MdOutlineMail, MdPassword } from 'react-icons/md';
import toast from 'react-hot-toast';
import { AxiosError } from 'axios';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../../utils/axios/axiosInstance';

interface FormData {
  userName: string;
  password: string;
}

const LoginPage = () => {
  const [formData, setFormData] = useState<FormData>({
    userName: '',
    password: '',
  });

  const queryClient = useQueryClient();

  const {
    mutate: login,
    isError,
    isPending,
    error,
  } = useMutation({
    mutationFn: async (formData: FormData) => {
      try {
        const res = await axiosInstance.post('/api/v1/auth/login', formData);
        return res.data;
      } catch (error) {
        if (error instanceof AxiosError) {
          toast.error(error.response?.data.error);
        }
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['authUser'] });
    },
  });

  const handleSubmit = (e: FormEvent<HTMLFormElement>): void => {
    e.preventDefault();
    login(formData);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <main className="max-w-screen-xl mx-auto flex h-screen">
      <div className="flex-1 hidden lg:flex items-center justify-center">
        <NoviagramLogo className="lg:w-2/3 fill-white" />
      </div>

      <div className="flex-1 flex flex-col justify-center items-center">
        <form className="flex gap-4 flex-col" onSubmit={handleSubmit}>
          <NoviagramLogo className="w-24 lg:hidden fill-white" />

          <h1 className="text-4xl font-extrabold text-white">Dołącz</h1>

          <label className="input input-bordered rounded-2xl flex items-center gap-2">
            <MdOutlineMail />

            <input
              type="text"
              className="grow"
              placeholder="Nazwa użytkownika"
              name="userName"
              onChange={handleInputChange}
              value={formData.userName}
            />
          </label>

          <label className="input input-bordered rounded-2xl flex items-center gap-2">
            <MdPassword />

            <input
              type="password"
              className="grow"
              placeholder="Hasło"
              name="password"
              onChange={handleInputChange}
              value={formData.password}
            />
          </label>

          <button
            type="submit"
            className="btn rounded-full btn-primary text-white mt-2 bg-green-800"
          >
            {isPending ? 'Ładowanie...' : 'Zalogować się'}
          </button>

          {isError && (
            <p className="text-red-500">
              {error.message || 'Something went wrong'}
            </p>
          )}
        </form>

        <div className="flex flex-col gap-2 mt-4">
          <p className="text-white text-lg">Nie masz konta?</p>

          <Link to="/signup">
            <button className="btn rounded-full btn-primary text-white btn-outline w-full">
              Utwórz nowe
            </button>
          </Link>
        </div>
      </div>
    </main>
  );
};

export default LoginPage;
