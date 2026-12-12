export type Product = { id: number; name: string; subtitle: string; category: string; origin: string; spec: string; flavor: string; description: string; brewing: string; image: string; color: string; featured: number; created_at: string };
export type News = { id: number; title: string; category: string; summary: string; content: string; image: string; published_at: string; created_at: string };
export type Resource = { id: number; title: string; description: string; file: string; size: string; created_at: string };
export type Message = { id: number; name: string; company: string; phone: string; email: string; interest: string; message: string; status: string; created_at: string };
export type Entity = 'products' | 'news' | 'resources' | 'messages';
