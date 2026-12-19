import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { INITIAL_PRODUCTS, INITIAL_MOCK_ORDERS } from '../data/mockData';

const LOCAL_PRODUCTS_KEY = 'aura_bijoux_products_v1';
const LOCAL_ORDERS_KEY = 'aura_bijoux_orders_v1';

function readLocal(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) {
      localStorage.setItem(key, JSON.stringify(fallback));
      return [...fallback];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...fallback];
  } catch {
    return [...fallback];
  }
}

function writeLocal(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // ignore storage quota errors
  }
}

// ==========================================
// PRODUCTS
// ==========================================
export async function fetchProducts() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data) && data.length > 0) {
      return { data, source: 'supabase' };
    }
    if (error) {
      console.warn('Supabase fetchProducts error, falling back to local data:', error.message);
    }
  }
  return { data: readLocal(LOCAL_PRODUCTS_KEY, INITIAL_PRODUCTS), source: 'local' };
}

export async function createProduct(productInput) {
  const payload = {
    name: productInput.name,
    slug:
      productInput.slug ||
      productInput.name
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, ''),
    category: productInput.category,
    price: Number(productInput.price) || 0,
    compare_at_price: productInput.compare_at_price ? Number(productInput.compare_at_price) : null,
    image_url: productInput.image_url || '/images/bracelet-gold.jpg',
    description: productInput.description || '',
    material: productInput.material || 'Acier inoxydable 316L',
    waterproof: productInput.waterproof ?? true,
    gift_box_included: productInput.gift_box_included ?? true,
    in_stock: productInput.in_stock ?? true,
    featured: productInput.featured ?? false,
    details: Array.isArray(productInput.details)
      ? productInput.details
      : [
          'Acier inoxydable haute qualité',
          'Résistant à l’eau & anti-ternissement',
          'Coffret cadeau luxe Aura Bijoux inclus',
        ],
  };

  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase.from('products').insert([payload]).select().single();
    if (!error && data) return data;
    if (error) console.warn('Supabase createProduct error:', error.message);
  }

  const localProducts = readLocal(LOCAL_PRODUCTS_KEY, INITIAL_PRODUCTS);
  const newProduct = {
    ...payload,
    id: `prod-${Date.now()}`,
    created_at: new Date().toISOString(),
  };
  writeLocal(LOCAL_PRODUCTS_KEY, [newProduct, ...localProducts]);
  return newProduct;
}

export async function updateProduct(id, updates) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('products')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    if (!error && data) return data;
    if (error) console.warn('Supabase updateProduct error:', error.message);
  }

  const localProducts = readLocal(LOCAL_PRODUCTS_KEY, INITIAL_PRODUCTS);
  let updatedItem = null;
  const next = localProducts.map((p) => {
    if (p.id === id) {
      updatedItem = { ...p, ...updates };
      return updatedItem;
    }
    return p;
  });
  writeLocal(LOCAL_PRODUCTS_KEY, next);
  return updatedItem;
}

export async function deleteProduct(id) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('products').delete().eq('id', id);
    if (!error) return true;
    console.warn('Supabase deleteProduct error:', error.message);
  }

  const localProducts = readLocal(LOCAL_PRODUCTS_KEY, INITIAL_PRODUCTS);
  const next = localProducts.filter((p) => p.id !== id);
  writeLocal(LOCAL_PRODUCTS_KEY, next);
  return true;
}

// ==========================================
// ORDERS & ORDER ITEMS
// ==========================================
export async function fetchOrders() {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .select('*, order_items(*)')
      .order('created_at', { ascending: false });

    if (!error && Array.isArray(data)) {
      return { data, source: 'supabase' };
    }
    if (error) {
      console.warn('Supabase fetchOrders error, falling back to local data:', error.message);
    }
  }
  return { data: readLocal(LOCAL_ORDERS_KEY, INITIAL_MOCK_ORDERS), source: 'local' };
}

export async function createOrder(orderPayload, items) {
  const isStopDesk = orderPayload.delivery_type === 'stop_desk';
  const cleanAddress = isStopDesk
    ? orderPayload.address?.trim() || null
    : orderPayload.address?.trim() || null;

  const subtotal = items.reduce(
    (sum, item) => sum + Number(item.unit_price ?? item.price) * Number(item.quantity),
    0
  );
  const deliveryPrice = Number(orderPayload.delivery_price) || 0;
  const totalAmount = subtotal + deliveryPrice;

  const orderRecord = {
    customer_name: orderPayload.customer_name.trim(),
    phone: orderPayload.phone.trim(),
    wilaya: orderPayload.wilaya,
    commune: orderPayload.commune.trim(),
    delivery_type: orderPayload.delivery_type,
    address: cleanAddress,
    delivery_price: deliveryPrice,
    subtotal,
    total_amount: totalAmount,
    status: orderPayload.status || 'nouvelle',
    notes: orderPayload.notes?.trim() || '',
  };

  if (isSupabaseConfigured && supabase) {
    const { data: createdOrder, error: orderError } = await supabase
      .from('orders')
      .insert([orderRecord])
      .select()
      .single();

    if (!orderError && createdOrder) {
      const orderItemsPayload = items.map((item) => ({
        order_id: createdOrder.id,
        product_id: item.product_id || item.id,
        product_name: item.product_name || item.name,
        unit_price: Number(item.unit_price ?? item.price),
        quantity: Number(item.quantity),
        image_url: item.image_url || null,
      }));

      const { data: insertedItems, error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItemsPayload)
        .select();

      if (itemsError) {
        console.warn('Supabase order_items insert error:', itemsError.message);
      }

      return {
        ...createdOrder,
        order_items: insertedItems || orderItemsPayload,
      };
    }

    if (orderError) {
      console.warn('Supabase createOrder error, saving locally:', orderError.message);
    }
  }

  // Fallback local persistence for immediate preview
  const localOrders = readLocal(LOCAL_ORDERS_KEY, INITIAL_MOCK_ORDERS);
  const id = `ORD-${new Date().getFullYear()}-${String(1000 + localOrders.length + 1)}`;
  const newOrder = {
    id,
    created_at: new Date().toISOString(),
    ...orderRecord,
    order_items: items.map((item, idx) => ({
      id: `item-${Date.now()}-${idx}`,
      order_id: id,
      product_id: item.product_id || item.id,
      product_name: item.product_name || item.name,
      unit_price: Number(item.unit_price ?? item.price),
      quantity: Number(item.quantity),
      image_url: item.image_url || null,
    })),
  };
  writeLocal(LOCAL_ORDERS_KEY, [newOrder, ...localOrders]);
  return newOrder;
}

export async function updateOrderStatus(orderId, status) {
  if (isSupabaseConfigured && supabase) {
    const { data, error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId)
      .select('*, order_items(*)')
      .single();
    if (!error && data) return data;
    if (error) console.warn('Supabase updateOrderStatus error:', error.message);
  }

  const localOrders = readLocal(LOCAL_ORDERS_KEY, INITIAL_MOCK_ORDERS);
  let updated = null;
  const next = localOrders.map((o) => {
    if (o.id === orderId) {
      updated = { ...o, status };
      return updated;
    }
    return o;
  });
  writeLocal(LOCAL_ORDERS_KEY, next);
  return updated;
}

export async function deleteOrder(orderId) {
  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.from('orders').delete().eq('id', orderId);
    if (!error) return true;
    console.warn('Supabase deleteOrder error:', error.message);
  }

  const localOrders = readLocal(LOCAL_ORDERS_KEY, INITIAL_MOCK_ORDERS);
  writeLocal(
    LOCAL_ORDERS_KEY,
    localOrders.filter((o) => o.id !== orderId)
  );
  return true;
}
