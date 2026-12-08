import React, { useState, useEffect, useCallback } from 'react';
import { Modal } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';

export interface CartItem {
    id: number | string;
    name: string;
    variant: string;
    price: number;
    quantity: number;
    qty?: number;
    image: string;
    selected: boolean;
}

const CART_STORAGE_KEY = 'ra_scrafts_cart_v1';
const MAX_ITEM_QTY = 99;
let inMemoryCart: CartItem[] = [];
const listeners = new Set<() => void>();

function notify() {
    listeners.forEach((fn) => {
        try {
            fn();
        } catch {}
    });
}

export function loadCart(): CartItem[] {
    if (typeof window !== 'undefined' && window.localStorage) {
        try {
            const data = window.localStorage.getItem(CART_STORAGE_KEY);
            if (data) {
                const parsed = JSON.parse(data);
                if (Array.isArray(parsed)) {
                    return parsed.map((item) => {
                        const rawQty = Number(item.quantity ?? item.qty ?? 1);
                        const safeQty = Number.isFinite(rawQty)
                            ? Math.min(MAX_ITEM_QTY, Math.max(1, Math.floor(rawQty)))
                            : 1;
                        return {
                            ...item,
                            quantity: safeQty,
                            qty: safeQty,
                            selected: Boolean(item.selected),
                        };
                    });
                }
            }
        } catch {}
    }
    return inMemoryCart.map((item) => ({ ...item, selected: Boolean(item.selected) }));
}

export function saveCart(items: CartItem[]) {
    inMemoryCart = items;
    if (typeof window !== 'undefined' && window.localStorage) {
        try {
            window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
        } catch {}
    }
    notify();
}

if (typeof window !== 'undefined') {
    inMemoryCart = loadCart();
}

export function parsePrice(price: string | number): number {
    if (typeof price === 'number') return Number.isFinite(price) && price > 0 ? Math.floor(price) : 0;
    if (!price) return 0;
    const cleaned = price.toString().replace(/[^0-9]/g, '');
    const parsed = parseInt(cleaned, 10);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export const cartActions = {
    addItem(newItem: {
        name: string;
        price: string | number;
        variant?: string;
        image?: string;
        quantity?: number;
    }): { ok: boolean; reason?: string } {
        const cleanName = String(newItem.name || '').trim();
        if (!cleanName) {
            return { ok: false, reason: 'Nama produk tidak valid.' };
        }

        const numPrice = parsePrice(newItem.price);
        if (numPrice <= 0) {
            return { ok: false, reason: 'Harga produk tidak valid.' };
        }

        const rawQty = Number(newItem.quantity ?? 1);
        const qty = Number.isFinite(rawQty) && rawQty > 0 ? Math.floor(rawQty) : 1;
        if (qty > MAX_ITEM_QTY) {
            return { ok: false, reason: `Jumlah maksimal per produk adalah ${MAX_ITEM_QTY} buket.` };
        }

        const current = loadCart();
        const variant = String(newItem.variant || 'Standard').trim() || 'Standard';
        const image = newItem.image || '';

        const idx = current.findIndex((i) => i.name === cleanName && i.variant === variant);
        let updated: CartItem[];
        if (idx > -1) {
            if (current[idx].quantity + qty > MAX_ITEM_QTY) {
                return {
                    ok: false,
                    reason: `Stok/batas keranjang maksimal ${MAX_ITEM_QTY} buket untuk "${cleanName}".`,
                };
            }
            const newQty = current[idx].quantity + qty;
            updated = [...current];
            updated[idx] = {
                ...current[idx],
                price: numPrice,
                quantity: newQty,
                qty: newQty,
                selected: false,
            };
        } else {
            const item: CartItem = {
                id: Date.now() + Math.floor(Math.random() * 1000),
                name: cleanName,
                variant,
                price: numPrice,
                quantity: qty,
                qty,
                image,
                selected: false,
            };
            updated = [item, ...current];
        }
        saveCart(updated);
        return { ok: true };
    },

    updateQuantity(id: number | string, delta: number): { ok: boolean; reason?: string } {
        const current = loadCart();
        const target = current.find((i) => String(i.id) === String(id));
        if (!target) {
            return { ok: false, reason: 'Produk tidak ditemukan di keranjang.' };
        }

        const nextQty = target.quantity + delta;
        if (nextQty < 1) {
            return { ok: false, reason: 'Jumlah minimal 1 buket. Gunakan ikon hapus untuk menghapus produk.' };
        }
        if (nextQty > MAX_ITEM_QTY) {
            return { ok: false, reason: `Jumlah maksimal per produk adalah ${MAX_ITEM_QTY} buket.` };
        }

        const updated = current.map((i) =>
            String(i.id) === String(id) ? { ...i, quantity: nextQty, qty: nextQty } : i
        );
        saveCart(updated);
        return { ok: true };
    },

    toggleSelect(id: number | string) {
        const current = loadCart();
        const updated = current.map((i) =>
            String(i.id) === String(id) ? { ...i, selected: !i.selected } : i
        );
        saveCart(updated);
    },

    toggleSelectAll(targetState: boolean) {
        const current = loadCart();
        const updated = current.map((i) => ({ ...i, selected: targetState }));
        saveCart(updated);
    },

    removeItem(id: number | string) {
        const current = loadCart();
        const updated = current.filter((i) => String(i.id) !== String(id));
        saveCart(updated);
    },

    clearSelected() {
        const current = loadCart();
        const updated = current.filter((i) => !i.selected);
        saveCart(updated);
    },

    clearAll() {
        saveCart([]);
    },
};

export function useCart() {
    const [cartItems, setCartItems] = useState<CartItem[]>(() =>
        typeof window !== 'undefined' ? loadCart() : []
    );

    useEffect(() => {
        setCartItems(loadCart());
        const listener = () => setCartItems([...loadCart()]);
        listeners.add(listener);
        return () => {
            listeners.delete(listener);
        };
    }, []);

    const isAllSelected = cartItems.length > 0 && cartItems.every((item) => item.selected);
    const selectedItems = cartItems.filter((item) => item.selected);
    const totalItemsSelected = selectedItems.length;
    const totalBouquetsSelected = selectedItems.reduce((acc, item) => acc + item.quantity, 0);
    const totalPrice = selectedItems.reduce((acc, item) => acc + item.price * item.quantity, 0);

    const toggleSelectAll = useCallback(() => {
        cartActions.toggleSelectAll(!isAllSelected);
    }, [isAllSelected]);

    const toggleSelectItem = useCallback((id: number | string) => {
        cartActions.toggleSelect(id);
    }, []);

    const updateQuantity = useCallback((id: number | string, delta: number) => {
        return cartActions.updateQuantity(id, delta);
    }, []);

    const removeItem = useCallback((id: number | string) => {
        cartActions.removeItem(id);
    }, []);

    return {
        cartItems,
        selectedItems,
        isAllSelected,
        totalItemsSelected,
        totalBouquetsSelected,
        totalPrice,
        toggleSelectAll,
        toggleSelectItem,
        updateQuantity,
        removeItem,
        clearSelectedItems: cartActions.clearSelected,
        clearCart: cartActions.clearAll,
    };
}

export default function KeranjangPage({ onNavigateToCheckout }: { onNavigateToCheckout?: () => void }) {
    const router = useRouter();
    const params = useLocalSearchParams<{
        name?: string;
        price?: string;
        variant?: string;
        image?: string;
        imageUrl?: string;
        quantity?: string;
    }>();

    const [notifModal, setNotifModal] = useState<{
        visible: boolean;
        title: string;
        message: string;
    }>({
        visible: false,
        title: '',
        message: '',
    });

    const [itemToDelete, setItemToDelete] = useState<CartItem | null>(null);

    const openNotif = useCallback((title: string, message: string) => {
        setNotifModal({ visible: true, title, message });
    }, []);

    useEffect(() => {
        if (params.name) {
            const res = cartActions.addItem({
                name: params.name,
                price: params.price || 0,
                variant: params.variant || 'Standard',
                image: params.imageUrl || params.image || '',
                quantity: params.quantity ? parseInt(params.quantity, 10) : 1,
            });
            if (!res.ok && res.reason) {
                openNotif('Peringatan Produk', res.reason);
            }
        }
    }, [params.name, params.price, params.variant, params.imageUrl, params.image, params.quantity, openNotif]);

    useEffect(() => {
        if (typeof document !== 'undefined') {
            const linkId = 'google-fonts-ra-scrafts';
            if (!document.getElementById(linkId)) {
                const link = document.createElement('link');
                link.id = linkId;
                link.href = 'https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,600;0,700;1,500&family=Poppins:wght@300;400;500;600;700&display=swap';
                link.rel = 'stylesheet';
                document.head.appendChild(link);
            }
        }
    }, []);

    const {
        cartItems,
        selectedItems,
        isAllSelected,
        totalItemsSelected,
        totalBouquetsSelected,
        totalPrice,
        toggleSelectAll,
        toggleSelectItem,
        updateQuantity,
        removeItem
    } = useCart();

    const handleQtyChange = (item: CartItem, delta: number) => {
        const res = updateQuantity(item.id, delta);
        if (!res.ok && res.reason) {
            openNotif('Batas Jumlah', res.reason);
        }
    };

    const handleCheckout = () => {
        if (cartItems.length === 0) {
            openNotif('Keranjang Kosong', 'Tambahkan minimal 1 buket terlebih dahulu sebelum checkout.');
            return;
        }
        if (selectedItems.length === 0) {
            openNotif('Belum Ada Produk Dipilih', 'Centang minimal 1 produk untuk melanjutkan ke checkout.');
            return;
        }

        const hasInvalidItem = selectedItems.some(
            (item) =>
                !item.name.trim() ||
                !Number.isFinite(item.price) ||
                item.price <= 0 ||
                !Number.isFinite(item.quantity) ||
                item.quantity < 1 ||
                item.quantity > MAX_ITEM_QTY
        );
        if (hasInvalidItem || totalPrice <= 0) {
            openNotif(
                'Data Pesanan Tidak Valid',
                'Periksa kembali harga atau jumlah produk yang dipilih sebelum checkout.'
            );
            return;
        }

        if (onNavigateToCheckout) {
            onNavigateToCheckout();
        } else {
            try {
                router.push('./checkout');
            } catch (e) {
                console.log('Navigating to checkout...', e);
            }
        }
    };

    const handleBack = () => {
    try {
        if (typeof router.canGoBack === 'function' && router.canGoBack()) {
            router.back();
            return;
        }
    } catch {
        // lanjut ke fallback
    }
    try {
        router.replace('/user/Katalog' as any);
    } catch {
        if (typeof window !== 'undefined') {
            window.location.assign('/user');
        }
    }
};
    return (
        <div style={{
            width: '100%',
            flex: 1,
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FFF8F0',
            fontFamily: "'Poppins', sans-serif",
            boxSizing: 'border-box',
            overflow: 'hidden',
            position: 'relative'
        }}>

            {/* 1. Header (Top) */}
            <div style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                height: '60px',
                padding: '0 16px',
                borderBottom: '1px solid #E8A6BD',
                backgroundColor: '#FFF8F0',
                boxSizing: 'border-box',
                flexShrink: 0,
                zIndex: 2
            }}>
                <button
                    type="button"
                    onClick={handleBack}
                    style={{
                        position: 'absolute',
                        left: '16px',
                        top: '12px',
                        width: '36px',
                        height: '36px',
                        borderRadius: '50%',
                        border: '1px solid #E8A6BD',
                        backgroundColor: '#FFF8F0',
                        color: '#A83F68',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '20px',
                        paddingBottom: '2px',
                        boxSizing: 'border-box'
                    }}
                >
                    &#8249;
                </button>
                <h1 style={{
                    fontSize: '25px',
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 600,
                    color: '#A83F68',
                    margin: 0,
                    letterSpacing: '-0.3px'
                }}>
                    Keranjang Saya
                </h1>
                <span style={{ fontSize: '12px', color: '#A83F68', opacity: 0.85, marginTop: '2px' }}>
                    ra_scrafts.id
                </span>
            </div>

            {/* 2. Select All Bar (Hanya muncul saat keranjang tidak kosong) */}
            {cartItems.length > 0 && (
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 20px',
                    fontSize: '13px',
                    flexShrink: 0,
                    position: 'relative',
                    zIndex: 2
                }}>
                    <button
                        type="button"
                        onClick={toggleSelectAll}
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            cursor: 'pointer',
                            userSelect: 'none',
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            fontFamily: "'Poppins', sans-serif"
                        }}
                    >
                        <span style={{
                            width: '20px',
                            height: '20px',
                            borderRadius: '6px',
                            backgroundColor: isAllSelected ? '#A83F68' : '#FBEAF0',
                            border: isAllSelected ? 'none' : '1.5px solid #E8A6BD',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            transition: 'all 0.2s ease',
                            boxSizing: 'border-box'
                        }}>
                            {isAllSelected && (
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFF8F0" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="20 6 9 17 4 12"></polyline>
                                </svg>
                            )}
                        </span>
                        <span style={{ fontWeight: 500, color: '#A83F68', fontSize: '13px' }}>Pilih Semua</span>
                    </button>
                    <span style={{ fontSize: '12px', color: '#A83F68', opacity: 0.85 }}>
                        {totalItemsSelected} produk dipilih
                    </span>
                </div>
            )}

            {/* 3. Scrollable Content (Daftar Produk) */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '4px 16px 16px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                position: 'relative',
                zIndex: 1
            }}>
                {cartItems.length === 0 ? (
                    <div style={{
                        padding: '40px 20px',
                        textAlign: 'center',
                        color: '#A83F68',
                        backgroundColor: '#FBEAF0',
                        borderRadius: '20px',
                        border: '1px solid #E8A6BD',
                        marginTop: '20px'
                    }}>
                        <div style={{ fontSize: '36px', marginBottom: '10px' }}>🛒</div>
                        <p style={{ fontWeight: 600, fontSize: '15px', margin: 0 }}>Keranjang Anda kosong</p>
                        <p style={{ fontSize: '12px', opacity: 0.8, marginTop: '4px' }}>Yuk pilih buket bunga cantik untuk melengkapi harimu!</p>
                        <button
                            type="button"
                            onClick={() => router.push('./Katalog')}
                            style={{
                                marginTop: '14px',
                                backgroundColor: '#A83F68',
                                color: '#FFF8F0',
                                border: 'none',
                                padding: '8px 18px',
                                borderRadius: '12px',
                                fontSize: '12px',
                                fontWeight: 600,
                                cursor: 'pointer'
                            }}
                        >
                            Belanja Sekarang
                        </button>
                    </div>
                ) : (
                    cartItems.map((item) => (
                        <div key={item.id} style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '12px 14px',
                            border: '1px solid #E8A6BD',
                            borderRadius: '20px',
                            backgroundColor: '#FFFFFF',
                            boxShadow: '0 2px 8px rgba(168, 63, 104, 0.04)',
                            flexShrink: 0,
                            boxSizing: 'border-box'
                        }}>
                            {/* Checkbox */}
                            <button
                                type="button"
                                aria-label={`Pilih ${item.name}`}
                                onClick={() => toggleSelectItem(item.id)}
                                style={{
                                    width: '22px',
                                    height: '22px',
                                    borderRadius: '6px',
                                    backgroundColor: item.selected ? '#A83F68' : '#FBEAF0',
                                    border: item.selected ? 'none' : '1.5px solid #E8A6BD',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    flexShrink: 0,
                                    padding: 0,
                                    transition: 'all 0.2s ease',
                                    boxSizing: 'border-box'
                                }}
                            >
                                {item.selected && (
                                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#FFF8F0" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                                        <polyline points="20 6 9 17 4 12"></polyline>
                                    </svg>
                                )}
                            </button>

                            {/* Product Thumbnail */}
                            {item.image ? (
                                <img
                                    src={item.image}
                                    alt={item.name}
                                    style={{
                                        width: '76px',
                                        height: '92px',
                                        objectFit: 'cover',
                                        borderRadius: '16px',
                                        flexShrink: 0,
                                        backgroundColor: '#F7E6E6'
                                    }}
                                />
                            ) : (
                                <div style={{
                                    width: '76px',
                                    height: '92px',
                                    borderRadius: '16px',
                                    backgroundColor: '#F7E6E6',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    fontSize: '24px',
                                    flexShrink: 0
                                }}>🌸</div>
                            )}

                            {/* Product Info */}
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <h2 style={{
                                    fontSize: '16px',
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 600,
                                    color: '#A83F68',
                                    margin: 0,
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis'
                                }}>
                                    {item.name}
                                </h2>
                                <p style={{ fontSize: '11px', color: '#A83F68', margin: '2px 0 0 0', opacity: 0.8 }}>
                                    {item.variant}
                                </p>
                                <p style={{ fontSize: '14px', fontWeight: 600, color: '#A83F68', margin: '4px 0 0 0' }}>
                                    Rp {item.price.toLocaleString('id-ID')}
                                </p>

                                {/* Bottom row: Stepper + Trash */}
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: '8px' }}>
                                    <div style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        border: '1px solid #E8A6BD',
                                        borderRadius: '8px',
                                        overflow: 'hidden',
                                        height: '26px',
                                        backgroundColor: '#FFFFFF'
                                    }}>
                                        <button
                                            type="button"
                                            onClick={() => handleQtyChange(item, -1)}
                                            style={{
                                                width: '26px',
                                                height: '100%',
                                                border: 'none',
                                                background: 'none',
                                                color: '#A83F68',
                                                fontWeight: 700,
                                                fontSize: '14px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                paddingBottom: '2px'
                                            }}
                                        >
                                            &minus;
                                        </button>
                                        <span style={{
                                            minWidth: '24px',
                                            textAlign: 'center',
                                            fontSize: '12px',
                                            fontWeight: 600,
                                            color: '#A83F68'
                                        }}>
                                            {item.quantity}
                                        </span>
                                        <button
                                            type="button"
                                            onClick={() => handleQtyChange(item, 1)}
                                            style={{
                                                width: '26px',
                                                height: '100%',
                                                border: 'none',
                                                backgroundColor: '#A83F68',
                                                color: '#FFF8F0',
                                                fontWeight: 700,
                                                fontSize: '14px',
                                                cursor: 'pointer',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center'
                                            }}
                                        >
                                            +
                                        </button>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => setItemToDelete(item)}
                                        title="Hapus produk"
                                        style={{
                                            border: 'none',
                                            background: 'none',
                                            color: '#A83F68',
                                            cursor: 'pointer',
                                            padding: '4px',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            opacity: 0.75,
                                            transition: 'opacity 0.2s'
                                        }}
                                    >
                                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#A83F68" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                                            <path d="M3 6h18"></path>
                                            <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path>
                                            <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path>
                                            <line x1="10" y1="11" x2="10" y2="17"></line>
                                            <line x1="14" y1="11" x2="14" y2="17"></line>
                                        </svg>
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>

            {/* 4. Bottom Total & Checkout Bar */}
            <div style={{
                backgroundColor: '#FFF8F0',
                borderTop: '1px solid #EED7D8',
                padding: '12px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
                flexShrink: 0,
                zIndex: 2
            }}>
                <div>
                    <span style={{ fontSize: '11px', color: '#A83F68', display: 'block', opacity: 0.85 }}>
                        Total Harga
                    </span>
                    <span style={{ fontSize: '19px', fontWeight: 700, color: '#A83F68', display: 'block', marginTop: '1px' }}>
                        Rp {totalPrice.toLocaleString('id-ID')}
                    </span>
                    <span style={{ fontSize: '11px', color: '#A83F68', display: 'block', opacity: 0.85, marginTop: '1px' }}>
                        {totalBouquetsSelected} buket dipilih
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleCheckout}
                    disabled={selectedItems.length === 0}
                    style={{
                        backgroundColor: selectedItems.length > 0 ? '#A83F68' : '#D0C2C7',
                        color: '#FFF8F0',
                        border: 'none',
                        padding: '12px 26px',
                        borderRadius: '16px',
                        fontWeight: 600,
                        fontSize: '13px',
                        cursor: selectedItems.length > 0 ? 'pointer' : 'not-allowed',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '8px',
                        boxShadow: selectedItems.length > 0 ? '0 4px 12px rgba(168, 63, 104, 0.3)' : 'none',
                        transition: 'all 0.2s ease'
                    }}
                >
                    Checkout <span style={{ fontSize: '16px' }}>&rarr;</span>
                </button>
            </div>

            {/* Modal Notifikasi Validasi & Berhasil di Dalam Aplikasi */}
            {notifModal.visible && (
                <Modal
                    visible
                    transparent
                    animationType="fade"
                    onRequestClose={() => setNotifModal((prev) => ({ ...prev, visible: false }))}
                >
                    <div style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px',
                        boxSizing: 'border-box',
                        fontFamily: "'Poppins', sans-serif"
                    }}>
                        <div style={{
                            width: '100%',
                            maxWidth: '320px',
                            backgroundColor: '#FFF8F0',
                            borderRadius: '20px',
                            padding: '20px',
                            border: '1px solid #E8A6BD',
                            textAlign: 'center',
                            boxSizing: 'border-box'
                        }}>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: 700,
                                color: '#A83F68',
                                margin: '0 0 6px 0'
                            }}>
                                {notifModal.title}
                            </h3>
                            <p style={{
                                fontSize: '12px',
                                color: '#49343C',
                                lineHeight: 1.5,
                                margin: '0 0 18px 0'
                            }}>
                                {notifModal.message}
                            </p>
                            <button
                                type="button"
                                onClick={() => setNotifModal((prev) => ({ ...prev, visible: false }))}
                                style={{
                                    width: '100%',
                                    backgroundColor: '#A83F68',
                                    color: '#FFF8F0',
                                    border: 'none',
                                    padding: '10px',
                                    borderRadius: '12px',
                                    fontSize: '12px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: "'Poppins', sans-serif"
                                }}
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {/* Modal Konfirmasi Hapus Item di Dalam Aplikasi */}
            {itemToDelete !== null && (
                <Modal
                    visible
                    transparent
                    animationType="fade"
                    onRequestClose={() => setItemToDelete(null)}
                >
                    <div style={{
                        flex: 1,
                        width: '100%',
                        height: '100%',
                        backgroundColor: 'rgba(0, 0, 0, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '24px',
                        boxSizing: 'border-box',
                        fontFamily: "'Poppins', sans-serif"
                    }}>
                        <div style={{
                            width: '100%',
                            maxWidth: '320px',
                            backgroundColor: '#FFF8F0',
                            borderRadius: '20px',
                            padding: '20px',
                            border: '1px solid #E8A6BD',
                            textAlign: 'center',
                            boxSizing: 'border-box'
                        }}>
                            <h3 style={{
                                fontSize: '16px',
                                fontWeight: 700,
                                color: '#A83F68',
                                margin: '0 0 6px 0'
                            }}>
                                Hapus dari Keranjang
                            </h3>
                            <p style={{
                                fontSize: '12px',
                                color: '#49343C',
                                lineHeight: 1.5,
                                margin: '0 0 18px 0'
                            }}>
                                Yakin ingin menghapus &ldquo;{itemToDelete.name}&rdquo; dari keranjang?
                            </p>
                            <div style={{ display: 'flex', gap: '10px', width: '100%' }}>
                                <button
                                    type="button"
                                    onClick={() => setItemToDelete(null)}
                                    style={{
                                        flex: 1,
                                        backgroundColor: 'transparent',
                                        color: '#A83F68',
                                        border: '1px solid #E8A6BD',
                                        padding: '10px',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: "'Poppins', sans-serif"
                                    }}
                                >
                                    Batal
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        const removedName = itemToDelete.name;
                                        removeItem(itemToDelete.id);
                                        setItemToDelete(null);
                                        openNotif('Berhasil', `"${removedName}" berhasil dihapus dari keranjang.`);
                                    }}
                                    style={{
                                        flex: 1,
                                        backgroundColor: '#A83F68',
                                        color: '#FFF8F0',
                                        border: 'none',
                                        padding: '10px',
                                        borderRadius: '12px',
                                        fontSize: '12px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: "'Poppins', sans-serif"
                                    }}
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>
                    </div>
                </Modal>
            )}

        </div>
    );
}