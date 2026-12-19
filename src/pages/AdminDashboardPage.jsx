import React, { useEffect, useMemo, useState } from 'react';
import {
  Tabs,
  Table,
  Button,
  Tag,
  Input,
  Select,
  Modal,
  Form,
  InputNumber,
  Switch,
  Space,
  Popconfirm,
  Alert,
  Descriptions,
  message,
  Radio,
} from 'antd';
import {
  PlusOutlined,
  LogoutOutlined,
  ReloadOutlined,
  SearchOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  ShoppingCartOutlined,
  AppstoreOutlined,
  BarChartOutlined,
  ShopOutlined,
} from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  fetchOrders,
  fetchProducts,
  createOrder,
  updateOrderStatus,
  deleteOrder,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/api';
import { ALGERIAN_WILAYAS, getDeliveryPrice } from '../data/wilayas';
import { ORDER_STATUS_META, CATEGORIES, formatPrice } from '../data/mockData';

const PRODUCT_IMAGE_PRESETS = [
  { label: 'Parure Rubis', value: '/images/parure-red.jpg' },
  { label: 'Parure Argent', value: '/images/parure-silver.jpg' },
  { label: 'Bracelet Doré', value: '/images/bracelet-gold.jpg' },
  { label: 'Bracelet Rose', value: '/images/bracelet-pink.jpg' },
  { label: 'Montre Serpenti', value: '/images/watch-serpenti.jpg' },
  { label: 'Montre Rose', value: '/images/watch-pink.jpg' },
];

export default function AdminDashboardPage() {
  const { signOut, adminUser, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();

  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('tous');

  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetailOpen, setOrderDetailOpen] = useState(false);

  const [manualOrderOpen, setManualOrderOpen] = useState(false);
  const [manualForm] = Form.useForm();
  const [manualWilaya, setManualWilaya] = useState('16 - Alger');
  const [manualDeliveryType, setManualDeliveryType] = useState('domicile');
  const [manualProductId, setManualProductId] = useState(null);
  const [manualQty, setManualQty] = useState(1);
  const [savingOrder, setSavingOrder] = useState(false);

  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm] = Form.useForm();
  const [savingProduct, setSavingProduct] = useState(false);

  const loadAll = async () => {
    setLoading(true);
    try {
      const [ordersRes, productsRes] = await Promise.all([fetchOrders(), fetchProducts()]);
      setOrders(ordersRes.data || []);
      setProducts(productsRes.data || []);
      if (!manualProductId && productsRes.data?.length) {
        setManualProductId(productsRes.data[0].id);
      }
    } catch (err) {
      console.error(err);
      message.error('Erreur lors du chargement des données.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleLogout = async () => {
    await signOut();
    navigate('/admin/login');
  };

  // ==========================================
  // KPI STATS
  // ==========================================
  const stats = useMemo(() => {
    const totalOrders = orders.length;
    const pendingOrders = orders.filter((o) => o.status === 'nouvelle').length;
    const revenue = orders
      .filter((o) => o.status !== 'annulée')
      .reduce((sum, o) => sum + Number(o.total_amount || 0), 0);
    const inStockCount = products.filter((p) => p.in_stock).length;
    return { totalOrders, pendingOrders, revenue, inStockCount };
  }, [orders, products]);

  // ==========================================
  // ORDERS FILTERING & ACTIONS
  // ==========================================
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== 'tous' && order.status !== statusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase().trim();
        return (
          String(order.customer_name || '').toLowerCase().includes(q) ||
          String(order.phone || '').toLowerCase().includes(q) ||
          String(order.id || '').toLowerCase().includes(q) ||
          String(order.wilaya || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, orderSearch]);

  const handleStatusChange = async (orderId, nextStatus) => {
    try {
      const updated = await updateOrderStatus(orderId, nextStatus);
      setOrders((prev) => prev.map((o) => (o.id === orderId ? updated || { ...o, status: nextStatus } : o)));
      message.success(`Statut mis à jour : ${ORDER_STATUS_META[nextStatus]?.label || nextStatus}`);
    } catch {
      message.error('Impossible de mettre à jour le statut.');
    }
  };

  const handleDeleteOrder = async (orderId) => {
    try {
      await deleteOrder(orderId);
      setOrders((prev) => prev.filter((o) => o.id !== orderId));
      message.success('Commande supprimée.');
    } catch {
      message.error('Impossible de supprimer la commande.');
    }
  };

  const manualDeliveryPrice = getDeliveryPrice(manualWilaya, manualDeliveryType);
  const selectedManualProduct = products.find((p) => p.id === manualProductId);
  const manualSubtotal = selectedManualProduct ? Number(selectedManualProduct.price) * Number(manualQty || 1) : 0;
  const manualTotal = manualSubtotal + manualDeliveryPrice;

  const handleCreateManualOrder = async (values) => {
    if (!selectedManualProduct) {
      message.warning('Veuillez sélectionner un produit.');
      return;
    }
    setSavingOrder(true);
    try {
      const newOrder = await createOrder(
        {
          customer_name: values.customer_name,
          phone: values.phone,
          wilaya: values.wilaya,
          commune: values.commune,
          delivery_type: manualDeliveryType,
          address: manualDeliveryType === 'stop_desk' ? values.address || null : values.address,
          delivery_price: manualDeliveryPrice,
          status: values.status || 'nouvelle',
          notes: values.notes || '',
        },
        [
          {
            product_id: selectedManualProduct.id,
            product_name: selectedManualProduct.name,
            unit_price: selectedManualProduct.price,
            quantity: manualQty || 1,
            image_url: selectedManualProduct.image_url,
          },
        ]
      );
      setOrders((prev) => [newOrder, ...prev]);
      setManualOrderOpen(false);
      manualForm.resetFields();
      message.success('Commande manuelle ajoutée avec succès !');
    } catch {
      message.error("Erreur lors de la création de la commande.");
    } finally {
      setSavingOrder(false);
    }
  };

  // ==========================================
  // PRODUCTS CRUD
  // ==========================================
  const openAddProduct = () => {
    setEditingProduct(null);
    productForm.resetFields();
    productForm.setFieldsValue({
      category: 'Parures',
      image_url: '/images/parure-red.jpg',
      waterproof: true,
      gift_box_included: true,
      in_stock: true,
      material: 'Acier inoxydable 316L plaqué or 18K',
    });
    setProductModalOpen(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product);
    productForm.setFieldsValue({
      name: product.name,
      category: product.category,
      price: product.price,
      compare_at_price: product.compare_at_price,
      image_url: product.image_url,
      material: product.material,
      description: product.description,
      waterproof: product.waterproof,
      gift_box_included: product.gift_box_included,
      in_stock: product.in_stock,
    });
    setProductModalOpen(true);
  };

  const handleSaveProduct = async (values) => {
    setSavingProduct(true);
    try {
      if (editingProduct) {
        const updated = await updateProduct(editingProduct.id, values);
        setProducts((prev) => prev.map((p) => (p.id === editingProduct.id ? updated : p)));
        message.success('Produit mis à jour !');
      } else {
        const created = await createProduct(values);
        setProducts((prev) => [created, ...prev]);
        message.success('Nouveau produit ajouté !');
      }
      setProductModalOpen(false);
      productForm.resetFields();
    } catch {
      message.error("Erreur lors de l'enregistrement du produit.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleToggleStock = async (product, nextValue) => {
    try {
      const updated = await updateProduct(product.id, { in_stock: nextValue });
      setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      message.success(nextValue ? 'Produit marqué En stock' : 'Produit marqué Rupture de stock');
    } catch {
      message.error('Erreur lors de la mise à jour du stock.');
    }
  };

  const handleDeleteProduct = async (id) => {
    try {
      await deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
      message.success('Produit supprimé.');
    } catch {
      message.error('Impossible de supprimer le produit.');
    }
  };

  // ==========================================
  // TABLE COLUMNS
  // ==========================================
  const orderColumns = [
    {
      title: 'Réf / Date',
      dataIndex: 'id',
      key: 'id',
      width: 150,
      render: (id, record) => (
        <div>
          <strong style={{ fontSize: 12.5 }}>{String(id).slice(0, 14)}</strong>
          <div style={{ fontSize: 11, color: '#767066' }}>
            {record.created_at
              ? new Date(record.created_at).toLocaleDateString('fr-FR', {
                  day: '2-digit',
                  month: 'short',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              : '—'}
          </div>
        </div>
      ),
    },
    {
      title: 'Client',
      key: 'customer',
      render: (_, record) => (
        <div>
          <strong>{record.customer_name}</strong>
          <div style={{ fontSize: 12, color: '#6B655B' }}>{record.phone}</div>
        </div>
      ),
    },
    {
      title: 'Livraison',
      key: 'delivery',
      render: (_, record) => (
        <div>
          <div style={{ fontSize: 12.5 }}>
            {record.wilaya} — {record.commune}
          </div>
          <Tag color={record.delivery_type === 'stop_desk' ? 'blue' : 'gold'} style={{ marginTop: 2, fontSize: 10 }}>
            {record.delivery_type === 'stop_desk' ? 'Stop Desk' : 'Domicile'}
          </Tag>
        </div>
      ),
    },
    {
      title: 'Total',
      dataIndex: 'total_amount',
      key: 'total_amount',
      render: (val) => <strong style={{ color: '#1F1F1F' }}>{formatPrice(val)}</strong>,
    },
    {
      title: 'Statut',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status, record) => (
        <Select
          value={status}
          size="small"
          style={{ width: 130 }}
          onChange={(next) => handleStatusChange(record.id, next)}
          options={Object.entries(ORDER_STATUS_META).map(([key, meta]) => ({
            value: key,
            label: meta.label,
          }))}
        />
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 105,
      render: (_, record) => (
        <Space size={4}>
          <Button
            size="small"
            icon={<EyeOutlined />}
            onClick={() => {
              setSelectedOrder(record);
              setOrderDetailOpen(true);
            }}
          />
          <Popconfirm
            title="Supprimer cette commande ?"
            onConfirm={() => handleDeleteOrder(record.id)}
            okText="Oui"
            cancelText="Non"
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const productColumns = [
    {
      title: 'Produit',
      key: 'product',
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src={record.image_url}
            alt={record.name}
            style={{ width: 48, height: 56, objectFit: 'cover', borderRadius: 3, background: '#F4F0E8' }}
          />
          <div>
            <strong className="serif-title" style={{ fontSize: 16 }}>
              {record.name}
            </strong>
            <div style={{ fontSize: 11.5, color: '#C6A75E' }}>{record.category}</div>
          </div>
        </div>
      ),
    },
    {
      title: 'Prix',
      dataIndex: 'price',
      key: 'price',
      render: (val) => <strong>{formatPrice(val)}</strong>,
    },
    {
      title: 'Stock',
      dataIndex: 'in_stock',
      key: 'in_stock',
      render: (inStock, record) => (
        <Space>
          <Switch
            checked={inStock}
            onChange={(checked) => handleToggleStock(record, checked)}
            checkedChildren="En stock"
            unCheckedChildren="Rupture"
          />
        </Space>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 110,
      render: (_, record) => (
        <Space size={6}>
          <Button size="small" icon={<EditOutlined />} onClick={() => openEditProduct(record)} />
          <Popconfirm
            title="Supprimer ce produit ?"
            onConfirm={() => handleDeleteProduct(record.id)}
            okText="Oui"
            cancelText="Non"
          >
            <Button size="small" danger icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img
            src="/images/logo.png.jpg"
            alt="Aura Bijoux"
            style={{ width: 42, height: 42, objectFit: 'contain', mixBlendMode: 'multiply' }}
          />
          <div>
            <div className="serif-title" style={{ fontSize: 21, fontWeight: 600, lineHeight: 1.1 }}>
              Aura Bijoux — Admin
            </div>
            <div style={{ fontSize: 11.5, color: '#767066' }}>{adminUser?.email}</div>
          </div>
        </div>

        <Space wrap>
          <Link to="/">
            <Button icon={<ShopOutlined />}>Voir la boutique</Button>
          </Link>
          <Button icon={<ReloadOutlined />} onClick={loadAll} loading={loading}>
            Actualiser
          </Button>
          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => {
              manualForm.resetFields();
              manualForm.setFieldsValue({
                wilaya: '16 - Alger',
                delivery_type: 'domicile',
                status: 'nouvelle',
              });
              setManualWilaya('16 - Alger');
              setManualDeliveryType('domicile');
              setManualQty(1);
              if (products.length && !manualProductId) setManualProductId(products[0].id);
              setManualOrderOpen(true);
            }}
          >
            Ajouter une commande
          </Button>
          <Button icon={<LogoutOutlined />} onClick={handleLogout}>
            Déconnexion
          </Button>
        </Space>
      </header>

      <main className="luxury-container" style={{ paddingTop: 24, paddingBottom: 48 }}>
        {!isSupabaseConfigured && (
          <Alert
            type="warning"
            showIcon
            style={{ marginBottom: 20 }}
            message="Mode aperçu local (données de démonstration)"
            description="Ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY dans votre fichier .env et exécutez supabase-schema.sql pour connecter votre base Supabase en production."
          />
        )}

        {/* KPI CARDS */}
        <div className="admin-kpi-grid">
          <div className="kpi-card">
            <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066' }}>
              Total Commandes
            </div>
            <div className="serif-title" style={{ fontSize: 34, fontWeight: 700, marginTop: 4 }}>
              {stats.totalOrders}
            </div>
          </div>
          <div className="kpi-card">
            <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066' }}>
              En attente (Nouvelles)
            </div>
            <div className="serif-title" style={{ fontSize: 34, fontWeight: 700, marginTop: 4, color: '#C6A75E' }}>
              {stats.pendingOrders}
            </div>
          </div>
          <div className="kpi-card">
            <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066' }}>
              Chiffre d’affaires
            </div>
            <div className="serif-title" style={{ fontSize: 30, fontWeight: 700, marginTop: 6, color: '#2F6F4E' }}>
              {formatPrice(stats.revenue)}
            </div>
          </div>
          <div className="kpi-card">
            <div style={{ fontSize: 11.5, textTransform: 'uppercase', letterSpacing: '0.1em', color: '#767066' }}>
              Produits en stock
            </div>
            <div className="serif-title" style={{ fontSize: 34, fontWeight: 700, marginTop: 4 }}>
              {stats.inStockCount} <span style={{ fontSize: 16, color: '#9A9387' }}>/ {products.length}</span>
            </div>
          </div>
        </div>

        <div className="luxury-card" style={{ padding: '16px 18px' }}>
          <Tabs
            defaultActiveKey="orders"
            items={[
              {
                key: 'orders',
                label: (
                  <span>
                    <ShoppingCartOutlined /> Commandes ({orders.length})
                  </span>
                ),
                children: (
                  <div>
                    <div
                      style={{
                        display: 'flex',
                        gap: 12,
                        marginBottom: 16,
                        flexWrap: 'wrap',
                        justifyContent: 'space-between',
                      }}
                    >
                      <Input
                        placeholder="Rechercher client, téléphone, wilaya..."
                        prefix={<SearchOutlined />}
                        allowClear
                        value={orderSearch}
                        onChange={(e) => setOrderSearch(e.target.value)}
                        style={{ maxWidth: 320 }}
                      />

                      <Select
                        value={statusFilter}
                        onChange={setStatusFilter}
                        style={{ width: 190 }}
                        options={[
                          { value: 'tous', label: 'Tous les statuts' },
                          { value: 'nouvelle', label: 'Nouvelle' },
                          { value: 'confirmée', label: 'Confirmée' },
                          { value: 'livrée', label: 'Livrée' },
                          { value: 'annulée', label: 'Annulée' },
                        ]}
                      />
                    </div>

                    <Table
                      rowKey="id"
                      columns={orderColumns}
                      dataSource={filteredOrders}
                      loading={loading}
                      scroll={{ x: 760 }}
                      pagination={{ pageSize: 8 }}
                    />
                  </div>
                ),
              },
              {
                key: 'products',
                label: (
                  <span>
                    <AppstoreOutlined /> Stock &amp; Produits ({products.length})
                  </span>
                ),
                children: (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 16 }}>
                      <Button type="primary" icon={<PlusOutlined />} onClick={openAddProduct}>
                        Nouveau produit
                      </Button>
                    </div>

                    <Table
                      rowKey="id"
                      columns={productColumns}
                      dataSource={products}
                      loading={loading}
                      scroll={{ x: 600 }}
                      pagination={{ pageSize: 10 }}
                    />
                  </div>
                ),
              },
              {
                key: 'stats',
                label: (
                  <span>
                    <BarChartOutlined /> Statistiques
                  </span>
                ),
                children: (
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16, padding: '8px 0' }}>
                    {Object.entries(ORDER_STATUS_META).map(([key, meta]) => {
                      const count = orders.filter((o) => o.status === key).length;
                      const sum = orders
                        .filter((o) => o.status === key)
                        .reduce((s, o) => s + Number(o.total_amount || 0), 0);
                      return (
                        <div
                          key={key}
                          style={{
                            background: meta.bg,
                            border: `1px solid ${meta.color}40`,
                            borderRadius: 4,
                            padding: 20,
                          }}
                        >
                          <div style={{ color: meta.color, fontWeight: 600, textTransform: 'uppercase', fontSize: 12, letterSpacing: '0.08em' }}>
                            {meta.label}
                          </div>
                          <div className="serif-title" style={{ fontSize: 32, fontWeight: 700, margin: '6px 0 2px' }}>
                            {count} commande{count > 1 ? 's' : ''}
                          </div>
                          <div style={{ fontSize: 13.5, color: '#4A463F' }}>{formatPrice(sum)}</div>
                        </div>
                      );
                    })}
                  </div>
                ),
              },
            ]}
          />
        </div>
      </main>

      {/* ORDER DETAIL MODAL */}
      <Modal
        title={`Détails de la commande ${selectedOrder?.id || ''}`}
        open={orderDetailOpen}
        onCancel={() => setOrderDetailOpen(false)}
        footer={[
          <Button key="close" onClick={() => setOrderDetailOpen(false)}>
            Fermer
          </Button>,
        ]}
        width={620}
      >
        {selectedOrder && (
          <div>
            <Descriptions column={1} bordered size="small" style={{ marginBottom: 18 }}>
              <Descriptions.Item label="Client">{selectedOrder.customer_name}</Descriptions.Item>
              <Descriptions.Item label="Téléphone">{selectedOrder.phone}</Descriptions.Item>
              <Descriptions.Item label="Wilaya / Commune">
                {selectedOrder.wilaya} — {selectedOrder.commune}
              </Descriptions.Item>
              <Descriptions.Item label="Mode de livraison">
                {selectedOrder.delivery_type === 'stop_desk' ? 'Stop Desk' : 'À domicile'}
              </Descriptions.Item>
              <Descriptions.Item label="Adresse">
                {selectedOrder.address || 'Non spécifiée (Stop Desk)'}
              </Descriptions.Item>
              <Descriptions.Item label="Notes">{selectedOrder.notes || '—'}</Descriptions.Item>
            </Descriptions>

            <h4 className="serif-title" style={{ fontSize: 19, marginBottom: 10 }}>
              Articles commandés
            </h4>
            <div style={{ background: '#FAF8F5', padding: 14, borderRadius: 4, border: '1px solid #EFEAE0' }}>
              {(selectedOrder.order_items || []).map((item, idx) => (
                <div key={idx} className="summary-row">
                  <span>
                    {item.product_name} × {item.quantity}
                  </span>
                  <strong>{formatPrice(item.unit_price * item.quantity)}</strong>
                </div>
              ))}
              <div className="summary-row">
                <span>Livraison</span>
                <span>{formatPrice(selectedOrder.delivery_price)}</span>
              </div>
              <div className="summary-row total">
                <span>Total</span>
                <span style={{ color: '#A68840' }}>{formatPrice(selectedOrder.total_amount)}</span>
              </div>
            </div>
          </div>
        )}
      </Modal>

      {/* MANUAL ORDER MODAL */}
      <Modal
        title="Ajouter une commande manuellement"
        open={manualOrderOpen}
        onCancel={() => setManualOrderOpen(false)}
        footer={null}
        width={600}
      >
        <Form
          form={manualForm}
          layout="vertical"
          onFinish={handleCreateManualOrder}
          initialValues={{ wilaya: '16 - Alger', delivery_type: 'domicile', status: 'nouvelle' }}
        >
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="customer_name" label="Nom du client" rules={[{ required: true }]}>
              <Input placeholder="Nom complet" />
            </Form.Item>
            <Form.Item name="phone" label="Téléphone" rules={[{ required: true }]}>
              <Input placeholder="05XX XX XX XX" />
            </Form.Item>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 12 }}>
            <Form.Item label="Produit">
              <Select
                value={manualProductId}
                onChange={setManualProductId}
                options={products.map((p) => ({
                  value: p.id,
                  label: `${p.name} — ${formatPrice(p.price)}`,
                }))}
              />
            </Form.Item>
            <Form.Item label="Quantité">
              <InputNumber min={1} max={20} value={manualQty} onChange={(v) => setManualQty(v || 1)} style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item label="Mode de livraison" name="delivery_type">
            <Radio.Group
              value={manualDeliveryType}
              onChange={(e) => setManualDeliveryType(e.target.value)}
            >
              <Radio value="domicile">À domicile</Radio>
              <Radio value="stop_desk">Stop Desk</Radio>
            </Radio.Group>
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="wilaya" label="Wilaya" rules={[{ required: true }]}>
              <Select
                showSearch
                optionFilterProp="label"
                onChange={setManualWilaya}
                options={ALGERIAN_WILAYAS.map((w) => ({
                  value: `${w.code} - ${w.name}`,
                  label: `${w.code} - ${w.name}`,
                }))}
              />
            </Form.Item>
            <Form.Item name="commune" label="Commune" rules={[{ required: true }]}>
              <Input placeholder="Commune" />
            </Form.Item>
          </div>

          <Form.Item
            name="address"
            label={manualDeliveryType === 'stop_desk' ? 'Adresse (Optionnel)' : 'Adresse'}
            rules={manualDeliveryType === 'stop_desk' ? [] : [{ required: true }]}
          >
            <Input placeholder="Adresse de livraison" />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <Form.Item name="status" label="Statut initial">
              <Select
                options={Object.entries(ORDER_STATUS_META).map(([k, v]) => ({
                  value: k,
                  label: v.label,
                }))}
              />
            </Form.Item>
            <Form.Item name="notes" label="Notes">
              <Input placeholder="Optionnel" />
            </Form.Item>
          </div>

          <div style={{ background: '#FAF8F5', padding: 12, borderRadius: 4, marginBottom: 16, border: '1px solid #EFEAE0' }}>
            <div className="summary-row" style={{ padding: '4px 0' }}>
              <span>Sous-total</span>
              <span>{formatPrice(manualSubtotal)}</span>
            </div>
            <div className="summary-row" style={{ padding: '4px 0' }}>
              <span>Livraison</span>
              <span>{formatPrice(manualDeliveryPrice)}</span>
            </div>
            <div className="summary-row total" style={{ marginTop: 6, paddingTop: 8 }}>
              <span>Total</span>
              <span style={{ color: '#A68840' }}>{formatPrice(manualTotal)}</span>
            </div>
          </div>

          <Button type="primary" htmlType="submit" block size="large" loading={savingOrder}>
            Enregistrer la commande
          </Button>
        </Form>
      </Modal>

      {/* PRODUCT ADD / EDIT MODAL */}
      <Modal
        title={editingProduct ? 'Modifier le produit' : 'Ajouter un produit'}
        open={productModalOpen}
        onCancel={() => setProductModalOpen(false)}
        footer={null}
        width={600}
      >
        <Form form={productForm} layout="vertical" onFinish={handleSaveProduct}>
          <Form.Item name="name" label="Nom du bijou" rules={[{ required: true }]}>
            <Input placeholder="Ex : Parure Rubis Écarlate" />
          </Form.Item>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <Form.Item name="category" label="Catégorie" rules={[{ required: true }]}>
              <Select
                options={CATEGORIES.filter((c) => c !== 'Tous').map((c) => ({
                  value: c,
                  label: c,
                }))}
              />
            </Form.Item>
            <Form.Item name="price" label="Prix (DA)" rules={[{ required: true }]}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="compare_at_price" label="Ancien prix">
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>

          <Form.Item name="image_url" label="Image (URL ou asset local)" rules={[{ required: true }]}>
            <Select
              showSearch
              mode={undefined}
              options={PRODUCT_IMAGE_PRESETS}
              placeholder="Choisir une image"
            />
          </Form.Item>

          <Form.Item name="material" label="Matière">
            <Input placeholder="Acier inoxydable 316L plaqué or 18K" />
          </Form.Item>

          <Form.Item name="description" label="Description">
            <Input.TextArea rows={3} />
          </Form.Item>

          <Space size="large" wrap style={{ marginBottom: 18 }}>
            <Form.Item name="in_stock" label="En stock" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
            <Form.Item name="waterproof" label="Waterproof" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
            <Form.Item name="gift_box_included" label="Coffret inclus" valuePropName="checked" style={{ marginBottom: 0 }}>
              <Switch />
            </Form.Item>
          </Space>

          <Button type="primary" htmlType="submit" block size="large" loading={savingProduct}>
            {editingProduct ? 'Mettre à jour' : 'Ajouter le produit'}
          </Button>
        </Form>
      </Modal>
    </div>
  );
}
