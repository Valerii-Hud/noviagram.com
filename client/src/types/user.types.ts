export interface User {
  _id: string;
  userName: string;
  email: string;
  fullName: string;
  profileImage: string;
  coverImage: string;
  link: string;
  bio: string;
  followers: string[] | User[];
  following: string[] | User[];
  isVerified: boolean;
}
