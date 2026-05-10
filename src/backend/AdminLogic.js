import { supabase } from '../lib/supabaseClient';
import { toast } from 'sonner';

const BUCKET = 'product-images';

// Internal: derive the storage path from a public URL so we can delete cleanly.
function pathFromPublicUrl(url) {
  const marker = `/${BUCKET}/`;
  const idx = url.indexOf(marker);
  return idx === -1 ? null : url.slice(idx + marker.length);
}

// Internal: simple slugify so a freshly-added product gets a URL-safe slug.
export function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

// Uploads an array of image files to Supabase Storage and returns their URLs.
export const handleImageUpload = async (files) => {
  try {
    if (!files || files.length === 0) return [];

    const results = [];
    for (const file of files) {
      const ext = (file.name.split('.').pop() || 'jpg').toLowerCase();
      const path = `${crypto.randomUUID()}.${ext}`;

      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(path, file, { cacheControl: '3600', upsert: false });

      if (error) throw error;

      const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
      results.push({ secureUrl: data.publicUrl, publicId: path });
    }

    return results;
  } catch (error) {
    console.error('Supabase upload failed:', error);
    toast.error('Image upload failed');
    return null;
  }
};

// Adds a new product to Supabase. Accepts either pre-uploaded URLs (in
// productData.images) OR raw File[]s — uploads any provided files and merges.
export const addProduct = async (productData, files = [], setNewModel) => {
  try {
    let images = productData.images ?? [];

    if (files && files.length > 0) {
      const uploadResults = await handleImageUpload(files);
      if (!uploadResults || uploadResults.length === 0) {
        throw new Error('Image uploads failed. Aborting product addition.');
      }
      images = [...images, ...uploadResults.map((r) => r.secureUrl)];
    }

    if (images.length === 0) {
      throw new Error('At least one image is required.');
    }

    const payload = {
      name: productData.name,
      slug: productData.slug || slugify(productData.name),
      description: productData.description ?? null,
      price: Number(productData.price),
      category: productData.category ?? null,
      sizes: productData.sizes ?? [],
      stock_count: Number(productData.stock_count) || 0,
      images,
      is_active: productData.is_active ?? true,
    };

    const { data, error } = await supabase
      .from('products')
      .insert([payload])
      .select()
      .single();

    if (error) throw error;

    if (typeof setNewModel === 'function') {
      setNewModel(data);
    }

    toast.success('Product added successfully!');
    return data;
  } catch (error) {
    toast.error('Add Product Error: ' + error.message);
    return null;
  }
};

// Fetches all products (admin sees inactive ones too — RLS allows authenticated SELECT).
export const getProducts = async () => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error('Get Products Error:', error.message);
    return [];
  }
};

// Fetches a single product by id.
export const getProduct = async (id) => {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Get Product Error:', error.message);
    return null;
  }
};

// Fetches all orders (authenticated SELECT only).
export const getOrders = async () => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw error;
    return data ?? [];
  } catch (error) {
    console.error('Get Orders Error:', error.message);
    return [];
  }
};

export const updateOrderStatus = async (orderId, status) => {
  try {
    if (!orderId) throw new Error('Order ID is required for update.');

    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) throw error;

    toast.success('Order status updated successfully!');
  } catch (error) {
    toast.error('Update Order Status Error: ' + error.message);
    console.log(error);
  }
};

// Updates a product, optionally uploading additional images.
// newFiles: File[]  — optional new images to append
// retainedUrls: string[]  — existing URLs the user chose to keep (null = keep all)
export const updateProduct = async (productData, newFiles = [], retainedUrls = null) => {
  try {
    if (!productData?.id) throw new Error('Product ID is required for update.');

    let mergedUrls = retainedUrls !== null ? [...retainedUrls] : (productData.images ?? []);

    if (newFiles && newFiles.length > 0) {
      const uploadResults = await handleImageUpload(newFiles);
      if (!uploadResults) throw new Error('Image uploads failed during update.');
      mergedUrls = [...mergedUrls, ...uploadResults.map((r) => r.secureUrl)];
    }

    const payload = {
      name: productData.name,
      slug: productData.slug || slugify(productData.name),
      description: productData.description ?? null,
      price: Number(productData.price),
      category: productData.category ?? null,
      sizes: productData.sizes ?? [],
      stock_count: Number(productData.stock_count) || 0,
      images: mergedUrls,
      is_active: productData.is_active ?? true,
    };

    const { data, error } = await supabase
      .from('products')
      .update(payload)
      .eq('id', productData.id)
      .select()
      .single();

    if (error) throw error;

    toast.success('Product updated!');
    return data;
  } catch (error) {
    toast.error('Update Product Error: ' + error.message);
    console.error('Update Product Error:', error.message);
    return null;
  }
};

// Removes one image from Storage given its public URL. Best-effort.
export const deleteImageByUrl = async (url) => {
  const path = pathFromPublicUrl(url);
  if (!path) return;
  try {
    await supabase.storage.from(BUCKET).remove([path]);
  } catch (error) {
    console.error('Storage delete failed:', error.message);
  }
};

// Deletes a product (and best-effort cleans up its uploaded images).
export const deleteProduct = async (productId) => {
  try {
    if (!productId) throw new Error('Product ID is required for deletion.');

    // Fetch first so we know which images to clean from Storage.
    const { data: product } = await supabase
      .from('products')
      .select('images')
      .eq('id', productId)
      .single();

    const { error } = await supabase.from('products').delete().eq('id', productId);
    if (error) throw error;

    if (product?.images?.length) {
      await Promise.all(product.images.map((url) => deleteImageByUrl(url)));
    }

    toast.success('Product deleted');
    console.log('Product deleted successfully');
  } catch (error) {
    toast.error('Delete Product Error: ' + error.message);
    console.error('Delete Product Error:', error.message);
  }
};
