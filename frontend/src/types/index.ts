export interface User {
  id: number;
  username: string;
  email?: string;
  image_file?: string | null;
  image_path: string;
}

export interface Post {
  id: number;
  title: string;
  content: string;
  user_id: number;
  date_posted: string;
  author: User;
}

export interface Page<T> {
  posts: T[];
  total: number;
  skip: number;
  limit: number;
  has_more: boolean;
}

