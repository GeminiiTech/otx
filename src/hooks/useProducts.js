import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';

// Fallback data if Supabase isn't configured
const FALLBACK_PRODUCTS = [
  {
    id: '1',
    name: 'Essential Heavyweight Tee',
    slug: 'essential-heavyweight-tee',
    description: 'A premium heavyweight t-shirt for everyday wear.',
    price: 15000,
    images: ['https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80'],
    sizes: ['S', 'M', 'L', 'XL'],
    category: 'T-Shirts',
    stock_count: 100
  },
  {
    id: '2',
    name: 'Signature Hoodie',
    slug: 'signature-hoodie',
    description: 'Cozy and stylish hoodie featuring our signature logo.',
    price: 35000,
    images: ['https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80'],
    sizes: ['M', 'L', 'XL'],
    category: 'Outerwear',
    stock_count: 50
  },
  {
    id: '3',
    name: 'Classic Cargo Pants',
    slug: 'classic-cargo-pants',
    description: 'Durable cargo pants with plenty of pocket space.',
    price: 25000,
    images: ['https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'],
    sizes: ['S', 'M', 'L'],
    category: 'Bottoms',
    stock_count: 75
  },
  {
    id: '4',
    name: 'Minimalist Cap',
    slug: 'minimalist-cap',
    description: 'A simple, clean cap for any outfit.',
    price: 8000,
    images: ['https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=800&q=80'],
    sizes: ['One Size'],
    category: 'Accessories',
    stock_count: 200
  }
];

export function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchProducts() {
      try {
        const { data, error } = await supabase
          .from('products')
          .select('*')
          .eq('is_active', true)
          .order('created_at', { ascending: false });

        if (error) {
          console.error("Supabase error fetching products, using fallback", error);
          setProducts(FALLBACK_PRODUCTS);
        } else if (data && data.length > 0) {
          setProducts(data);
        } else {
          setProducts(FALLBACK_PRODUCTS);
        }
      } catch (err) {
        console.error("Failed to fetch products, using fallback", err);
        setProducts(FALLBACK_PRODUCTS);
        setError(err);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  return { products, loading, error };
}
