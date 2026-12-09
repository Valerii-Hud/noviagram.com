import type { User } from './user.types';

export interface Post {
  _id: string;
  text?: string;
  image?: string;
  gif?: string;
  likes: string[];
  dislikes: string[];
  saves: string[];
  reposts: string[];
  comments?: Comment[];
  user: User;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
}

export interface Comment {
  _id: string;
  text: string;
  user: User;
  createdAt: string;
  updatedAt: string;
}

export interface Notification {
  _id: string;
  type: string;
  from: User;
  createdAt: string;
  updatedAt: string;
}
