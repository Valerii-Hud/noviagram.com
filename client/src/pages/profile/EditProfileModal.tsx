import { useState } from 'react';
import type { ChangeEvent } from 'react';
import useUpdateProfile from '../../hooks/useUpdateProfile';
import type { User } from '../../types/user.types';

export interface UpdateUserFormData {
  fullName?: string;
  userName?: string;
  email?: string;
  bio?: string;
  link?: string;
  newPassword?: string;
  currentPassword?: string;
  profileImage?: string;
  coverImage?: string;
}

type FormField = keyof UpdateUserFormData;

const EditProfileModal = ({ authUser }: { authUser: User }) => {
  const [formData, setFormData] = useState<UpdateUserFormData>({
    fullName: authUser.fullName ?? '',
    userName: authUser.userName ?? '',
    email: authUser.email ?? '',
    bio: authUser.bio ?? '',
    link: authUser.link ?? '',
    newPassword: '',
    currentPassword: '',
  });

  const handleInputChange = (
    e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name as FormField]: value,
    }));
  };

  const handleOpenModal = (): void => {
    const modal = document.getElementById(
      'edit_profile_modal'
    ) as HTMLDialogElement | null;

    modal?.showModal();
  };

  const { updateProfile, isUpdatingProfile } = useUpdateProfile();

  return (
    <>
      <button
        type="button"
        className="btn btn-outline rounded-full btn-sm"
        onClick={handleOpenModal}
      >
        {isUpdatingProfile ? 'Aktualizowanie...' : 'Edytuj profil'}
      </button>

      <dialog id="edit_profile_modal" className="modal">
        <div className="modal-box border rounded-md border-gray-700 shadow-md">
          <h3 className="font-bold text-lg my-3">Edytuj profil</h3>

          <form
            className="flex flex-col gap-4"
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile(formData);
            }}
          >
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Imię i nazwisko"
                className="flex-1 input border border-gray-700 rounded p-2 input-md"
                value={formData.fullName}
                name="fullName"
                onChange={handleInputChange}
              />

              <input
                type="text"
                placeholder="Nazwa użytkownika"
                className="flex-1 input border border-gray-700 rounded p-2 input-md"
                value={formData.userName}
                name="userName"
                onChange={handleInputChange}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                placeholder="E-mail"
                className="flex-1 input border border-gray-700 rounded p-2 input-md"
                value={formData.email}
                name="email"
                onChange={handleInputChange}
              />

              <textarea
                placeholder="Biografia"
                className="flex-1 input border border-gray-700 rounded p-2 input-md"
                value={formData.bio}
                name="bio"
                onChange={handleInputChange}
              />
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="password"
                placeholder="Aktualne hasło"
                className="flex-1 input border border-gray-700 rounded p-2 input-md"
                value={formData.currentPassword}
                name="currentPassword"
                onChange={handleInputChange}
              />

              <input
                type="password"
                placeholder="Nowe hasło"
                className="flex-1 input border border-gray-700 rounded p-2 input-md"
                value={formData.newPassword}
                name="newPassword"
                onChange={handleInputChange}
              />
            </div>

            <input
              type="text"
              placeholder="Link"
              className="flex-1 input border border-gray-700 rounded p-2 input-md"
              value={formData.link}
              name="link"
              onChange={handleInputChange}
            />

            <button
              type="submit"
              className="btn btn-primary rounded-full btn-sm text-white"
            >
              Aktualizować
            </button>
          </form>
        </div>

        <form method="dialog" className="modal-backdrop">
          <button type="submit" className="outline-none">
            Zamknąć
          </button>
        </form>
      </dialog>
    </>
  );
};

export default EditProfileModal;
