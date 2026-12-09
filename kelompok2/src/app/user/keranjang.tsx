import React, { useState, useEffect, useCallback } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Trash2 } from 'lucide-react-native';

const nativeStyles = StyleSheet.create({
        page: {
            flex: 1,
            backgroundColor: '#FFF8F0',
        },
        header: {
            height: 60,
            paddingHorizontal: 16,
            alignItems: 'center',
            justifyContent: 'center',
            borderBottomWidth: 1,
            borderBottomColor: '#E8A6BD',
            flexShrink: 0,
        },
        backButton: {
            position: 'absolute',
            left: 16,
            top: 12,
            width: 36,
            height: 36,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: '#E8A6BD',
            backgroundColor: '#FFF8F0',
            alignItems: 'center',
            justifyContent: 'center',
        },
        backButtonText: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 28,
            lineHeight: 32,
            marginTop: -4,
        },
        title: {
            color: '#A83F68',
            fontFamily: 'serif',
            fontSize: 25,
            fontWeight: '600',
            letterSpacing: -0.3,
        },
        subtitle: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 12,
            opacity: 0.85,
            marginTop: 2,
        },
        selectAllBar: {
            minHeight: 44,
            paddingHorizontal: 20,
            paddingVertical: 12,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexShrink: 0,
        },
        selectAllButton: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 10,
        },
        checkbox: {
            width: 22,
            height: 22,
            borderRadius: 6,
            borderWidth: 1.5,
            borderColor: '#E8A6BD',
            backgroundColor: '#FBEAF0',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
        },
        checkboxSelected: {
            borderWidth: 0,
            backgroundColor: '#A83F68',
        },
        checkmark: {
            color: '#FFF8F0',
            fontFamily: 'sans-serif',
            fontSize: 15,
            fontWeight: '700',
            lineHeight: 19,
        },
        selectAllText: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 13,
            fontWeight: '500',
        },
        selectedCount: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 12,
            opacity: 0.85,
        },
        productList: {
            flex: 1,
        },
        productListContent: {
            paddingHorizontal: 16,
            paddingTop: 4,
            paddingBottom: 16,
            gap: 12,
        },
        emptyCard: {
            marginTop: 20,
            paddingHorizontal: 20,
            paddingVertical: 40,
            alignItems: 'center',
            backgroundColor: '#FBEAF0',
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#E8A6BD',
        },
        emptyIcon: {
            fontSize: 36,
            marginBottom: 10,
        },
        emptyTitle: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 15,
            fontWeight: '600',
            textAlign: 'center',
        },
        emptyMessage: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 12,
            opacity: 0.8,
            marginTop: 4,
            textAlign: 'center',
        },
        shopButton: {
            marginTop: 14,
            paddingHorizontal: 18,
            paddingVertical: 8,
            borderRadius: 12,
            backgroundColor: '#A83F68',
        },
        shopButtonText: {
            color: '#FFF8F0',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: '600',
        },
        productCard: {
            flexDirection: 'row',
            alignItems: 'center',
            gap: 12,
            paddingVertical: 12,
            paddingHorizontal: 14,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#E8A6BD',
            backgroundColor: '#FFFFFF',
            shadowColor: '#A83F68',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.04,
            shadowRadius: 8,
            elevation: 1,
            flexShrink: 0,
        },
        productImage: {
            width: 76,
            height: 92,
            borderRadius: 16,
            backgroundColor: '#F7E6E6',
            flexShrink: 0,
        },
        imagePlaceholder: {
            width: 76,
            height: 92,
            borderRadius: 16,
            backgroundColor: '#F7E6E6',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
        },
        placeholderIcon: {
            fontSize: 24,
        },
        productInfo: {
            flex: 1,
            minWidth: 0,
        },
        productName: {
            color: '#A83F68',
            fontFamily: 'serif',
            fontSize: 16,
            fontWeight: '600',
        },
        variant: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 11,
            opacity: 0.8,
            marginTop: 2,
        },
        price: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 14,
            fontWeight: '600',
            marginTop: 4,
        },
        productActions: {
            marginTop: 8,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
        },
        quantityControl: {
            height: 26,
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: '#E8A6BD',
            borderRadius: 8,
            overflow: 'hidden',
            backgroundColor: '#FFFFFF',
        },
        quantityButton: {
            width: 26,
            height: 26,
            alignItems: 'center',
            justifyContent: 'center',
        },
        quantityMinus: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 17,
            fontWeight: '700',
            lineHeight: 22,
        },
        quantity: {
            minWidth: 24,
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: '600',
            textAlign: 'center',
        },
        quantityAddButton: {
            width: 26,
            height: 26,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: '#A83F68',
        },
        quantityAddText: {
            color: '#FFF8F0',
            fontFamily: 'sans-serif',
            fontSize: 14,
            fontWeight: '700',
        },
        deleteButton: {
            padding: 4,
            alignItems: 'center',
            justifyContent: 'center',
            opacity: 0.75,
        },
        footer: {
            paddingVertical: 12,
            paddingHorizontal: 20,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderTopWidth: 1,
            borderTopColor: '#EED7D8',
            backgroundColor: '#FFF8F0',
            flexShrink: 0,
        },
        totalLabel: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 11,
            opacity: 0.85,
        },
        totalPrice: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 19,
            fontWeight: '700',
            marginTop: 1,
        },
        totalItems: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 11,
            opacity: 0.85,
            marginTop: 1,
        },
        checkoutButton: {
            paddingVertical: 12,
            paddingHorizontal: 26,
            borderRadius: 16,
            backgroundColor: '#A83F68',
            elevation: 4,
        },
        checkoutButtonDisabled: {
            backgroundColor: '#D0C2C7',
            elevation: 0,
        },
        checkoutButtonText: {
            color: '#FFF8F0',
            fontFamily: 'sans-serif',
            fontSize: 13,
            fontWeight: '600',
        },
        checkoutArrow: {
            fontSize: 16,
        },
        modalBackdrop: {
            flex: 1,
            padding: 24,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'rgba(0, 0, 0, 0.45)',
        },
        modalCard: {
            width: '100%',
            maxWidth: 320,
            padding: 20,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: '#E8A6BD',
            backgroundColor: '#FFF8F0',
            alignItems: 'center',
        },
        modalTitle: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 16,
            fontWeight: '700',
            textAlign: 'center',
            marginBottom: 6,
        },
        modalMessage: {
            color: '#49343C',
            fontFamily: 'sans-serif',
            fontSize: 12,
            lineHeight: 18,
            textAlign: 'center',
            marginBottom: 18,
        },
        modalActions: {
            width: '100%',
            flexDirection: 'row',
            gap: 10,
        },
        modalPrimaryButton: {
            minHeight: 38,
            padding: 10,
            borderRadius: 12,
            backgroundColor: '#A83F68',
            alignItems: 'center',
            justifyContent: 'center',
            alignSelf: 'stretch',
            flex: 1,
        },
        modalPrimaryText: {
            color: '#FFF8F0',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: '600',
        },
        modalSecondaryButton: {
            minHeight: 38,
            padding: 10,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: '#E8A6BD',
            alignItems: 'center',
            justifyContent: 'center',
            flex: 1,
        },
        modalSecondaryText: {
            color: '#A83F68',
            fontFamily: 'sans-serif',
            fontSize: 12,
            fontWeight: '600',
        },
    });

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
            <View style={nativeStyles.page}>
                <View style={nativeStyles.header}>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityLabel="Kembali"
                        onPress={handleBack}
                        style={nativeStyles.backButton}
                    >
                        <Text style={nativeStyles.backButtonText}>{'\u2039'}</Text>
                    </Pressable>
                    <Text style={nativeStyles.title}>Keranjang Saya</Text>
                    <Text style={nativeStyles.subtitle}>ra_scrafts.id</Text>
                </View>

                {cartItems.length > 0 && (
                    <View style={nativeStyles.selectAllBar}>
                        <Pressable
                            accessibilityRole="checkbox"
                            accessibilityState={{ checked: isAllSelected }}
                            onPress={toggleSelectAll}
                            style={nativeStyles.selectAllButton}
                        >
                            <View style={[nativeStyles.checkbox, isAllSelected && nativeStyles.checkboxSelected]}>
                                {isAllSelected && <Text style={nativeStyles.checkmark}>{'\u2713'}</Text>}
                            </View>
                            <Text style={nativeStyles.selectAllText}>Pilih Semua</Text>
                        </Pressable>
                        <Text style={nativeStyles.selectedCount}>{totalItemsSelected} produk dipilih</Text>
                    </View>
                )}

                <ScrollView
                    style={nativeStyles.productList}
                    contentContainerStyle={nativeStyles.productListContent}
                    showsVerticalScrollIndicator={false}
                >
                    {cartItems.length === 0 ? (
                        <View style={nativeStyles.emptyCard}>
                            <Text style={nativeStyles.emptyIcon}>{'\u{1F6D2}'}</Text>
                            <Text style={nativeStyles.emptyTitle}>Keranjang Anda kosong</Text>
                            <Text style={nativeStyles.emptyMessage}>
                                Yuk pilih buket bunga cantik untuk melengkapi harimu!
                            </Text>
                            <Pressable onPress={() => router.push('./Katalog')} style={nativeStyles.shopButton}>
                                <Text style={nativeStyles.shopButtonText}>Belanja Sekarang</Text>
                            </Pressable>
                        </View>
                    ) : (
                        cartItems.map((item) => (
                            <View key={item.id} style={nativeStyles.productCard}>
                                <Pressable
                                    accessibilityRole="checkbox"
                                    accessibilityLabel={`Pilih ${item.name}`}
                                    accessibilityState={{ checked: item.selected }}
                                    onPress={() => toggleSelectItem(item.id)}
                                    style={[nativeStyles.checkbox, item.selected && nativeStyles.checkboxSelected]}
                                >
                                    {item.selected && <Text style={nativeStyles.checkmark}>{'\u2713'}</Text>}
                                </Pressable>

                                {item.image ? (
                                    <Image source={{ uri: item.image }} style={nativeStyles.productImage} />
                                ) : (
                                    <View style={nativeStyles.imagePlaceholder}>
                                        <Text style={nativeStyles.placeholderIcon}>{'\u{1F338}'}</Text>
                                    </View>
                                )}

                                <View style={nativeStyles.productInfo}>
                                    <Text numberOfLines={1} style={nativeStyles.productName}>{item.name}</Text>
                                    <Text style={nativeStyles.variant}>{item.variant}</Text>
                                    <Text style={nativeStyles.price}>Rp {item.price.toLocaleString('id-ID')}</Text>

                                    <View style={nativeStyles.productActions}>
                                        <View style={nativeStyles.quantityControl}>
                                            <Pressable
                                                accessibilityRole="button"
                                                accessibilityLabel={`Kurangi jumlah ${item.name}`}
                                                onPress={() => handleQtyChange(item, -1)}
                                                style={nativeStyles.quantityButton}
                                            >
                                                <Text style={nativeStyles.quantityMinus}>{'\u2212'}</Text>
                                            </Pressable>
                                            <Text style={nativeStyles.quantity}>{item.quantity}</Text>
                                            <Pressable
                                                accessibilityRole="button"
                                                accessibilityLabel={`Tambah jumlah ${item.name}`}
                                                onPress={() => handleQtyChange(item, 1)}
                                                style={nativeStyles.quantityAddButton}
                                            >
                                                <Text style={nativeStyles.quantityAddText}>+</Text>
                                            </Pressable>
                                        </View>
                                        <Pressable
                                            accessibilityRole="button"
                                            accessibilityLabel={`Hapus ${item.name}`}
                                            onPress={() => setItemToDelete(item)}
                                            style={nativeStyles.deleteButton}
                                        >
                                            <Trash2 size={18} color="#A83F68" strokeWidth={1.8} />
                                        </Pressable>
                                    </View>
                                </View>
                            </View>
                        ))
                    )}
                </ScrollView>

                <View style={nativeStyles.footer}>
                    <View>
                        <Text style={nativeStyles.totalLabel}>Total Harga</Text>
                        <Text style={nativeStyles.totalPrice}>Rp {totalPrice.toLocaleString('id-ID')}</Text>
                        <Text style={nativeStyles.totalItems}>{totalBouquetsSelected} buket dipilih</Text>
                    </View>
                    <Pressable
                        accessibilityRole="button"
                        accessibilityState={{ disabled: selectedItems.length === 0 }}
                        onPress={handleCheckout}
                        disabled={selectedItems.length === 0}
                        style={[
                            nativeStyles.checkoutButton,
                            selectedItems.length === 0 && nativeStyles.checkoutButtonDisabled,
                        ]}
                    >
                        <Text style={nativeStyles.checkoutButtonText}>
                            Checkout <Text style={nativeStyles.checkoutArrow}>{'\u2192'}</Text>
                        </Text>
                    </Pressable>
                </View>

                <Modal
                    visible={notifModal.visible}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setNotifModal((prev) => ({ ...prev, visible: false }))}
                >
                    <View style={nativeStyles.modalBackdrop}>
                        <View style={nativeStyles.modalCard}>
                            <Text style={nativeStyles.modalTitle}>{notifModal.title}</Text>
                            <Text style={nativeStyles.modalMessage}>{notifModal.message}</Text>
                            <Pressable
                                onPress={() => setNotifModal((prev) => ({ ...prev, visible: false }))}
                                style={nativeStyles.modalPrimaryButton}
                            >
                                <Text style={nativeStyles.modalPrimaryText}>OK</Text>
                            </Pressable>
                        </View>
                    </View>
                </Modal>

                <Modal
                    visible={itemToDelete !== null}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setItemToDelete(null)}
                >
                    <View style={nativeStyles.modalBackdrop}>
                        <View style={nativeStyles.modalCard}>
                            <Text style={nativeStyles.modalTitle}>Hapus dari Keranjang</Text>
                            <Text style={nativeStyles.modalMessage}>
                                Yakin ingin menghapus &ldquo;{itemToDelete?.name}&rdquo; dari keranjang?
                            </Text>
                            <View style={nativeStyles.modalActions}>
                                <Pressable
                                    onPress={() => setItemToDelete(null)}
                                    style={nativeStyles.modalSecondaryButton}
                                >
                                    <Text style={nativeStyles.modalSecondaryText}>Batal</Text>
                                </Pressable>
                                <Pressable
                                    onPress={() => {
                                        if (!itemToDelete) return;
                                        const removedName = itemToDelete.name;
                                        removeItem(itemToDelete.id);
                                        setItemToDelete(null);
                                        openNotif('Berhasil', `"${removedName}" berhasil dihapus dari keranjang.`);
                                    }}
                                    style={nativeStyles.modalPrimaryButton}
                                >
                                    <Text style={nativeStyles.modalPrimaryText}>Hapus</Text>
                                </Pressable>
                            </View>
                        </View>
                    </View>
                </Modal>
            </View>
        );
}