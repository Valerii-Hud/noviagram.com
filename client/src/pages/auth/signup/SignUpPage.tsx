import { Link } from 'react-router-dom';
import { useState } from 'react';
import type { FormEvent, ChangeEvent } from 'react';

import NoviagramLogo from '../../../components/svgs/NoviagramLogo';

import { MdOutlineMail } from 'react-icons/md';
import { FaUser } from 'react-icons/fa';
import { MdPassword, MdDriveFileRenameOutline } from 'react-icons/md';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import axiosInstance from '../../../utils/axios/axiosInstance';

import { AxiosError } from 'axios';
import toast from 'react-hot-toast';

interface FormData {
  email: string;
  userName: string;
  fullName: string;
  password: string;
}

const SignUpPage = () => {
  const [formData, setFormData] = useState<FormData>({
    email: '',
    userName: '',
    fullName: '',
    password: '',
  });

  const queryClient = useQueryClient();

  const {
    mutate: signup,
    isError,
    isPending,
    error,
  } = useMutation({
    mutationFn: async (formData: FormData) => {
      try {
        const res = await axiosInstance.post('/api/v1/auth/signup', formData);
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
    signup(formData);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>): void => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <main className="max-w-screen-xl mx-auto flex h-screen px-10">
      <div className="flex-1 hidden lg:flex items-center justify-center">
        <NoviagramLogo className="lg:w-2/3 " />
      </div>

      <div className="flex-1 flex flex-col justify-center items-center">
        <form
          className="lg:w-2/3 mx-auto md:mx-20 flex gap-4 flex-col"
          onSubmit={handleSubmit}
        >
          <NoviagramLogo className="w-24 lg:hidden " />

          <h1 className="text-4xl font-extrabold text-white">
            Dołącz już dziś
          </h1>

          <label className="input input-bordered rounded-2xl flex items-center gap-2">
            <FaUser />
            <input
              type="text"
              className="grow"
              placeholder="Nazwa użytkownika"
              name="userName"
              onChange={handleInputChange}
              value={formData.userName}
            />
          </label>

          <div className="flex gap-4 flex-wrap">
            <label className="input input-bordered rounded-2xl flex items-center gap-2 flex-1">
              <MdDriveFileRenameOutline />
              <input
                type="text"
                className="grow"
                placeholder="Imię i nazwisko"
                name="fullName"
                onChange={handleInputChange}
                value={formData.fullName}
              />
            </label>
            <label className="input input-bordered rounded-2xl flex items-center gap-2 flex-1">
              <MdOutlineMail />
              <input
                type="email"
                className="grow"
                placeholder="E-mail"
                name="email"
                onChange={handleInputChange}
                value={formData.email}
              />
            </label>
          </div>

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
            className="btn rounded-full bg-green-800 btn-primary text-white mt-2"
          >
            {isPending ? 'Ładowanie' : 'Utwórz konto'}
          </button>

          {isError && <p className="text-red-500">{error.message}</p>}
        </form>

        <div className="flex flex-col lg:w-2/3 gap-2 mt-4">
          <p className="text-white text-lg text-center">Masz już konto?</p>

          <Link to="/login">
            <button className="btn rounded-full btn-primary text-white btn-outline w-full">
              Zalogować się
            </button>
          </Link>
        </div>
      </div>
    </main>
  );
};

export default SignUpPage;
