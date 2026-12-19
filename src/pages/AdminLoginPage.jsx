import React, { useState } from 'react';
import { Form, Input, Button, Alert, message } from 'antd';
import { LockOutlined, MailOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminLoginPage() {
  const { signIn, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);

  const handleLogin = async (values) => {
    setLoading(true);
    try {
      await signIn(values.email, values.password);
      message.success('Connexion réussie !');
      navigate('/admin/commandes');
    } catch (err) {
      message.error(err?.message || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FAF8F5 0%, #F1EBDD 100%)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        className="luxury-card"
        style={{
          width: '100%',
          maxWidth: 420,
          textAlign: 'center',
          padding: '36px 28px',
          borderTop: '3px solid #C6A75E',
        }}
      >
        <img
          src="/images/logo.png.jpg"
          alt="Aura Bijoux"
          style={{
            width: 88,
            height: 88,
            objectFit: 'contain',
            margin: '0 auto 12px',
            mixBlendMode: 'multiply',
          }}
        />
        <h1 className="serif-title" style={{ fontSize: 30, margin: '0 0 6px 0' }}>
          Espace Administration
        </h1>
        <p style={{ color: '#767066', fontSize: 13.5, marginBottom: 22 }}>
          Connectez-vous pour gérer vos commandes et votre stock Aura Bijoux.
        </p>

        {!isSupabaseConfigured && (
          <Alert
            type="info"
            showIcon
            style={{ marginBottom: 18, textAlign: 'left', fontSize: 12.5 }}
            message="Mode aperçu local actif"
            description="Supabase n'est pas encore configuré (.env). Saisissez n'importe quel email et mot de passe (4+ caractères) pour accéder au tableau de bord."
          />
        )}

        <Form layout="vertical" onFinish={handleLogin} requiredMark={false}>
          <Form.Item
            name="email"
            label="Email administrateur"
            rules={[
              { required: true, message: 'Veuillez saisir votre email.' },
              { type: 'email', message: 'Email invalide.' },
            ]}
          >
            <Input prefix={<MailOutlined style={{ color: '#9A9387' }} />} placeholder="admin@aurabijoux.dz" size="large" />
          </Form.Item>

          <Form.Item
            name="password"
            label="Mot de passe"
            rules={[{ required: true, message: 'Veuillez saisir votre mot de passe.' }]}
          >
            <Input.Password prefix={<LockOutlined style={{ color: '#9A9387' }} />} placeholder="••••••••" size="large" />
          </Form.Item>

          <Button
            type="primary"
            htmlType="submit"
            block
            size="large"
            loading={loading}
            style={{ textTransform: 'uppercase', letterSpacing: '0.12em', marginTop: 6 }}
          >
            Se connecter
          </Button>
        </Form>

        <div style={{ marginTop: 22 }}>
          <Link to="/" style={{ fontSize: 13, color: '#6B655B', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <ArrowLeftOutlined /> Retour à la boutique
          </Link>
        </div>
      </div>
    </div>
  );
}
