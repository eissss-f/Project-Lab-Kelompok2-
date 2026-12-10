import React, { useState, useEffect, useMemo } from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    Pressable,
    TextInput,
    Image,
    ScrollView,
    Modal,
    StyleSheet,
    Platform,
    KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useLocalSearchParams } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import { decode } from 'base64-arraybuffer';
import {
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Calendar,
    Upload,
} from 'lucide-react-native';
import { useCart, CartItem, parsePrice } from './keranjang';
import { supabase } from '../../../lib/supabase';

interface FieldErrors {
    orderSummary?: string;
    customer?: string;
    recipientName?: string;
    cardMessage?: string;
    pickupDate?: string;
    pickupTime?: string;
    paymentMethod?: string;
    paymentProof?: string;
}

interface SelectedImageFile {
    uri: string;
    name: string;
    mimeType: string;
    base64?: string | null;
}

const PICKUP_TIME_OPTIONS = Array.from({ length: 14 }, (_, index) => {
    const hour = String(index + 8).padStart(2, '0');
    return { value: `${hour}:00`, label: `${hour}.00` };
});

const MONTH_NAMES_ID = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

const DAY_HEADERS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

const getDateValue = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const parseDateValue = (value: string) => {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
};

const formatDateId = (date: Date) =>
    `${date.getDate()} ${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;

const formatMonthYearId = (date: Date) =>
    `${MONTH_NAMES_ID[date.getMonth()]} ${date.getFullYear()}`;

export default function CheckoutPage({ onBackToCart }: { onBackToCart?: () => void }) {
    const router = useRouter();
    const params = useLocalSearchParams<{
        name?: string;
        price?: string;
        variant?: string;
        image?: string;
        imageUrl?: string;
        quantity?: string;
    }>();

    // State untuk menampung data pemesan dari tabel profiles
    const [customerName, setCustomerName] = useState<string>('Memuat...');
    const [customerPhone, setCustomerPhone] = useState<string>('Memuat...');
    const [profileLoaded, setProfileLoaded] = useState<boolean>(false);

    // Memastikan hook useCart aman digunakan
    const cartContext = useCart ? useCart() : null;
    const selectedItems: CartItem[] = cartContext?.selectedItems || [];
    const clearSelectedItems = cartContext?.clearSelectedItems || (() => {});

    const paramName = params.name;
    const paramPrice = params.price;
    const paramVariant = params.variant;
    const paramImage = params.imageUrl || params.image;
    const paramQuantity = params.quantity;

    // FIX UTAMA: Jika directItem ada, pakai directItem saja dan abaikan keranjang
    const cartSummary: CartItem[] = useMemo(() => {
        if (paramName) {
            const parsedQty = paramQuantity ? parseInt(paramQuantity, 10) : 1;
            const parsedPrice = parsePrice
                ? parsePrice(paramPrice || 0)
                : Number(paramPrice || 0);

            return [
                {
                    id: 'direct-param',
                    name: paramName,
                    variant: paramVariant || '',
                    price: parsedPrice,
                    quantity: Number.isNaN(parsedQty) ? 1 : parsedQty,
                    qty: Number.isNaN(parsedQty) ? 1 : parsedQty,
                    image: paramImage || '',
                    selected: true,
                },
            ];
        }

        return selectedItems.length > 0 ? selectedItems : [];
    }, [paramName, paramPrice, paramVariant, paramImage, paramQuantity, selectedItems]);

    const totalBouquets: number = useMemo(
        () =>
            cartSummary.reduce(
                (sum: number, item: CartItem) => sum + (item.quantity ?? item.qty ?? 1),
                0
            ),
        [cartSummary]
    );

    const totalPrice: number = useMemo(
        () =>
            cartSummary.reduce(
                (sum: number, item: CartItem) =>
                    sum + item.price * (item.quantity ?? item.qty ?? 1),
                0
            ),
        [cartSummary]
    );

    // Mengambil data pengguna yang login dan mencocokkannya dengan tabel profiles
    useEffect(() => {
        let isMounted = true;

        const fetchUserProfile = async () => {
            try {
                const { data: { user }, error: authError } = await supabase.auth.getUser();
                if (!isMounted) return;

                if (authError || !user) {
                    setCustomerName('Tamu / Belum Login');
                    setCustomerPhone('-');
                    return;
                }

                const { data: profile, error: profileError } = await supabase
                    .from('profiles')
                    .select('full_name, phone')
                    .eq('id', user.id)
                    .maybeSingle();

                if (!isMounted) return;

                if (profileError) {
                    setCustomerName(user.email || 'Pengguna');
                    setCustomerPhone('Belum diatur');
                    return;
                }

                if (profile) {
                    setCustomerName(profile.full_name || user.email || 'Tanpa Nama');
                    setCustomerPhone(profile.phone || 'No. HP belum diisi');
                } else {
                    setCustomerName(user.email || 'Pengguna');
                    setCustomerPhone('Belum diatur');
                }
            } catch (err) {
                console.error('Terjadi kesalahan:', err);
                if (isMounted) {
                    setCustomerName('Gagal memuat');
                    setCustomerPhone('-');
                }
            } finally {
                if (isMounted) {
                    setProfileLoaded(true);
                }
            }
        };

        fetchUserProfile();

        return () => {
            isMounted = false;
        };
    }, []);

    const [isCardActive, setIsCardActive] = useState<boolean>(false);
    const [recipientName, setRecipientName] = useState<string>('');
    const [cardMessage, setCardMessage] = useState<string>('');
    const [pickupDate, setPickupDate] = useState<string>('');
    const [showDatePicker, setShowDatePicker] = useState<boolean>(false);
    const [calendarMonth, setCalendarMonth] = useState<Date>(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [pickupTime, setPickupTime] = useState<string>('');
    const [showPickupTimeOptions, setShowPickupTimeOptions] = useState<boolean>(false);
    const [paymentMethod, setPaymentMethod] = useState<'DANA' | 'GoPay' | 'SeaBank' | ''>('');
    const [selectedFile, setSelectedFile] = useState<SelectedImageFile | null>(null);

    const [hasInteracted, setHasInteracted] = useState<boolean>(false);
    const [fileValidationError, setFileValidationError] = useState<string | null>(null);
    const [validationPopupMessage, setValidationPopupMessage] = useState<string | null>(null);

    const [showSuccessModal, setShowSuccessModal] = useState<boolean>(false);
    const [orderNumber, setOrderNumber] = useState<string>('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const computedErrors: FieldErrors = useMemo(() => {
        const errors: FieldErrors = {};

        if (cartSummary.length === 0) {
            errors.orderSummary = 'Belum ada produk yang dipilih untuk dipesan.';
        } else if (totalPrice <= 0) {
            errors.orderSummary = 'Total pembayaran tidak valid.';
        } else {
            const hasInvalidProduct = cartSummary.some(
                (item) =>
                    !item.name ||
                    !item.name.trim() ||
                    Number.isNaN(item.price) ||
                    item.price <= 0 ||
                    (item.quantity ?? item.qty ?? 1) < 1
            );
            if (hasInvalidProduct) {
                errors.orderSummary = 'Terdapat data produk yang tidak valid pada pesanan.';
            }
        }

        if (profileLoaded) {
            const isCustomerMissing =
                customerName === 'Tamu / Belum Login' ||
                customerName === 'Gagal memuat' ||
                !customerName.trim() ||
                !customerPhone.trim() ||
                customerPhone === '-' ||
                customerPhone === 'No. HP belum diisi' ||
                customerPhone === 'Belum diatur';

            if (isCustomerMissing) {
                errors.customer = 'Data pemesan (nama & no. HP) belum lengkap. Pastikan sudah login dan melengkapi profil.';
            }
        }

        // Kartu ucapan bersifat opsional; hanya divalidasi jika toggle "Aktif"
        if (isCardActive) {
            if (!recipientName.trim()) {
                errors.recipientName = 'Nama penerima kartu ucapan wajib diisi.';
            }
            if (!cardMessage.trim()) {
                errors.cardMessage = 'Pesan kartu ucapan wajib diisi.';
            }
        }

        if (!pickupDate.trim()) {
            errors.pickupDate = 'Tanggal pengambilan wajib dipilih.';
        } else {
            const now = new Date();
            const todayStr = getDateValue(now);
            if (pickupDate < todayStr) {
                errors.pickupDate = 'Tanggal pengambilan tidak boleh sebelum hari ini.';
            }
        }

        if (!pickupTime.trim()) {
            errors.pickupTime = 'Jam pengambilan wajib dipilih.';
        }

        if (!paymentMethod) {
            errors.paymentMethod = 'Metode pembayaran wajib dipilih.';
        }

        if (fileValidationError) {
            errors.paymentProof = fileValidationError;
        } else if (!selectedFile) {
            errors.paymentProof = 'Bukti pembayaran wajib diunggah.';
        }

        return errors;
    }, [
        cartSummary,
        totalPrice,
        profileLoaded,
        customerName,
        customerPhone,
        isCardActive,
        recipientName,
        cardMessage,
        pickupDate,
        pickupTime,
        paymentMethod,
        selectedFile,
        fileValidationError,
    ]);

    const visibleErrors: FieldErrors = hasInteracted ? computedErrors : {};
    const today = new Date();
    const calendarFirstDay = new Date(calendarMonth.getFullYear(), calendarMonth.getMonth(), 1);
    const calendarOffset = (calendarFirstDay.getDay() + 6) % 7;
    const calendarDayCount = new Date(
        calendarMonth.getFullYear(),
        calendarMonth.getMonth() + 1,
        0
    ).getDate();
    const calendarCellCount = Math.ceil((calendarOffset + calendarDayCount) / 7) * 7;
    const calendarDays = Array.from(
        { length: calendarCellCount },
        (_, index) => new Date(
            calendarMonth.getFullYear(),
            calendarMonth.getMonth(),
            index - calendarOffset + 1
        )
    );
    const calendarWeeks: Date[][] = [];
    for (let i = 0; i < calendarDays.length; i += 7) {
        calendarWeeks.push(calendarDays.slice(i, i + 7));
    }

    const formattedPickupDate = pickupDate
        ? formatDateId(parseDateValue(pickupDate))
        : '';

    const openDatePicker = () => {
        const dateToShow = pickupDate ? parseDateValue(pickupDate) : today;
        setCalendarMonth(new Date(dateToShow.getFullYear(), dateToShow.getMonth(), 1));
        setShowDatePicker(true);
    };

    // Fungsi untuk mendapatkan nomor tujuan berdasarkan metode pembayaran
    const getPaymentDestinationNumber = () => {
        if (paymentMethod === 'DANA' || paymentMethod === 'GoPay') {
            return '085703153539';
        }
        if (paymentMethod === 'SeaBank') {
            return '901670182055';
        }
        return 'Pilih metode pembayaran terlebih dahulu';
    };

    const handlePickImage = async () => {
        setHasInteracted(true);
        try {
            const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
            if (!permissionResult.granted) {
                const msg = 'Izin akses galeri diperlukan untuk mengunggah bukti pembayaran.';
                setFileValidationError(msg);
                setValidationPopupMessage(msg);
                return;
            }

            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ['images'],
                allowsEditing: false,
                quality: 0.85,
                base64: true,
            });

            if (result.canceled || !result.assets || result.assets.length === 0) {
                return;
            }

            const asset = result.assets[0];
            const mimeType = asset.mimeType || 'image/jpeg';

            if (!mimeType.startsWith('image/')) {
                const msg = 'File harus berupa gambar (JPG, PNG, atau WEBP).';
                setFileValidationError(msg);
                setValidationPopupMessage(msg);
                return;
            }

            if (asset.fileSize && asset.fileSize > 5 * 1024 * 1024) {
                const msg = 'Ukuran file bukti pembayaran maksimal 5 MB.';
                setFileValidationError(msg);
                setValidationPopupMessage(msg);
                return;
            }

            const derivedName =
                asset.fileName ||
                asset.uri.split('/').pop() ||
                `bukti-transfer-${Date.now()}.jpg`;

            setFileValidationError(null);
            setSelectedFile({
                uri: asset.uri,
                name: derivedName,
                mimeType,
                base64: asset.base64,
            });
        } catch (err) {
            console.error('Gagal memilih gambar:', err);
            const msg = 'Gagal memilih gambar dari galeri. Silakan coba lagi.';
            setFileValidationError(msg);
            setValidationPopupMessage(msg);
        }
    };

    const handleRemoveFile = () => {
        setHasInteracted(true);
        setFileValidationError(null);
        setSelectedFile(null);
    };

    const handleBack = () => {
        if (onBackToCart) {
            onBackToCart();
            return;
        }

        if (router.canGoBack()) {
            router.back();
            return;
        }

        router.replace('/user/keranjang' as any);
    };

    const handleSubmitOrder = async () => {
        setHasInteracted(true);

        const firstMessage = Object.values(computedErrors)[0] || null;
        if (firstMessage) {
            setValidationPopupMessage(firstMessage);
            return;
        }

        if (isSubmitting || !selectedFile) return;

        setIsSubmitting(true);

        let uploadedFilePath: string | null = null;
        let createdOrderId: string | null = null;

        try {
            const {
                data: { user },
                error: authError
            } = await supabase.auth.getUser();

            if (authError) throw authError;

            if (!user) {
                setValidationPopupMessage('Silakan login terlebih dahulu sebelum membuat pesanan.');
                return;
            }

            const { data: profile, error: profileError } = await supabase
                .from('profiles')
                .select('full_name, phone')
                .eq('id', user.id)
                .maybeSingle();

            if (profileError) throw profileError;

            const finalName = profile?.full_name?.trim() || user.email || '';
            const finalPhone = profile?.phone?.trim() || '';

            if (!finalName || !finalPhone) {
                const msg = 'Nama atau nomor HP belum tersedia. Silakan lengkapi profil terlebih dahulu.';
                setValidationPopupMessage(msg);
                return;
            }

            const phoneDigits = finalPhone.replace(/\D/g, '');
            if (phoneDigits.length < 10 || phoneDigits.length > 15) {
                const msg = 'Nomor HP di profil tidak valid (harus 10–15 digit). Silakan perbarui profil terlebih dahulu.';
                setValidationPopupMessage(msg);
                return;
            }

            const fileExtension =
                selectedFile.name.split('.').pop()?.toLowerCase() || 'jpg';

            const filePath = `${user.id}/${Date.now()}.${fileExtension}`;

            let filePayload: ArrayBuffer | Blob;
            if (selectedFile.base64) {
                filePayload = decode(selectedFile.base64);
            } else {
                const response = await fetch(selectedFile.uri);
                filePayload = await response.arrayBuffer();
            }

            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('payment-proofs')
                .upload(filePath, filePayload, {
                    contentType: selectedFile.mimeType || 'image/jpeg',
                    upsert: false
                });

            if (uploadError) throw uploadError;

            uploadedFilePath = uploadData.path;

            const { data: checkFile, error: checkError } = await supabase.storage
                .from('payment-proofs')
                .createSignedUrl(uploadData.path, 3600);

            if (checkError || !checkFile?.signedUrl) {
                throw new Error('Bukti pembayaran berhasil diunggah, tetapi gagal dibaca dari Storage.');
            }

            const pickupInformation =
                `Pengambilan: ${pickupDate || 'Belum ditentukan'} ${pickupTime || ''}`;

            const cardInformation = isCardActive
                ? `Nama penerima kartu: ${recipientName || '-'}\nPesan kartu: ${cardMessage || '-'}`
                : '';

            const notes = [pickupInformation, cardInformation]
                .filter(Boolean)
                .join('\n');

            const { data: order, error: orderError } = await supabase
                .from('orders')
                .insert({
                    user_id: user.id,
                    total_price: totalPrice,
                    shipping_address: 'Pengambilan langsung di toko',
                    recipient_name: finalName,
                    recipient_phone: finalPhone,
                    payment_method: paymentMethod,
                    payment_proof: uploadedFilePath,
                    status: 'menunggu_verifikasi',
                    notes: notes
                })
                .select('id, order_number')
                .single();

            if (orderError) throw orderError;

            createdOrderId = order.id;

            const orderItems = cartSummary.map((item) => {
                const variant = String(item.variant || '');
                const sizeMatch = variant.match(
                    /(^|[^A-Z])(XXL|XL|L|M|S)(?=$|[^A-Z])/i
                );

                if (!sizeMatch) {
                    throw new Error(
                        `Ukuran produk "${item.name}" tidak sesuai. Ukuran harus S, M, L, XL, atau XXL.`
                    );
                }

                return {
                    order_id: order.id,
                    product_id: null,
                    product_title: item.name,
                    product_photo: item.image || null,
                    size_name: sizeMatch[2].toUpperCase(),
                    quantity: Number(item.quantity || item.qty || 1),
                    price: Number(item.price)
                };
            });

            const { error: itemsError } = await supabase
                .from('order_items')
                .insert(orderItems);

            if (itemsError) throw itemsError;

            setOrderNumber(order.order_number);

            if (!paramName) {
                clearSelectedItems();
            }

            setShowSuccessModal(true);

        } catch (error: any) {
            console.error('Gagal membuat pesanan:', error);

            if (createdOrderId) {
                await supabase
                    .from('orders')
                    .delete()
                    .eq('id', createdOrderId);
            }

            if (uploadedFilePath) {
                await supabase.storage
                    .from('payment-proofs')
                    .remove([uploadedFilePath]);
            }

            setValidationPopupMessage(
                error?.message ||
                'Pesanan gagal disimpan. Silakan coba kembali.'
            );

        } finally {
            setIsSubmitting(false);
        }
    };

    const selectedTimeLabel =
        PICKUP_TIME_OPTIONS.find((option) => option.value === pickupTime)?.label || '';

    return (
        <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
            <KeyboardAvoidingView
                style={styles.container}
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            >
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity
                        onPress={handleBack}
                        activeOpacity={0.7}
                        style={styles.backButton}
                        accessibilityLabel="Kembali"
                    >
                        <ChevronLeft size={20} color="#A83F68" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Checkout</Text>
                    <Text style={styles.headerSubtitle}>ra_scrafts.id</Text>
                </View>

                {/* Scrollable Form Body */}
                <ScrollView
                    style={styles.scrollView}
                    contentContainerStyle={styles.scrollContent}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                >
                    {/* 1. Data Pemesan */}
                    <View style={[styles.card, visibleErrors.customer && styles.cardError]}>
                        <Text style={styles.cardTitle}>Data Pemesan</Text>
                        <View style={styles.rowBetween}>
                            <Text style={styles.labelMuted}>Nama Pemesan *</Text>
                            <View style={styles.badge}>
                                <Text style={styles.badgeText}>Dari akun</Text>
                            </View>
                        </View>
                        <Text style={styles.customerNameText}>{customerName}</Text>
                        <Text style={styles.labelMuted}>No. HP *</Text>
                        <Text style={styles.customerPhoneText}>{customerPhone}</Text>
                        {visibleErrors.customer ? (
                            <Text style={styles.errorText}>{visibleErrors.customer}</Text>
                        ) : null}
                    </View>

                    {/* 2. Ringkasan Pesanan */}
                    <View style={[styles.card, visibleErrors.orderSummary && styles.cardError]}>
                        <Text style={[styles.cardTitle, { marginBottom: 12 }]}>
                            Ringkasan Pesanan
                        </Text>
                        <View style={styles.itemList}>
                            {cartSummary.length === 0 ? (
                                <View style={styles.emptyCartBox}>
                                    <Text style={styles.emptyCartText}>
                                        Belum ada produk yang dipilih untuk checkout.
                                    </Text>
                                    <TouchableOpacity
                                        onPress={handleBack}
                                        activeOpacity={0.8}
                                        style={styles.emptyCartButton}
                                    >
                                        <Text style={styles.emptyCartButtonText}>
                                            Kembali ke Keranjang
                                        </Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                cartSummary.map((item: CartItem) => {
                                    const qty = item.quantity ?? item.qty ?? 1;
                                    return (
                                        <View key={item.id} style={styles.orderItemRow}>
                                            {item.image ? (
                                                <Image
                                                    source={{ uri: item.image }}
                                                    style={styles.orderItemImage}
                                                    resizeMode="cover"
                                                />
                                            ) : (
                                                <View style={styles.orderItemPlaceholder}>
                                                    <Text style={{ fontSize: 18 }}>🌸</Text>
                                                </View>
                                            )}
                                            <View style={styles.orderItemInfo}>
                                                <Text style={styles.orderItemName} numberOfLines={1}>
                                                    {item.name}
                                                </Text>
                                                {item.variant ? (
                                                    <Text style={styles.orderItemVariant}>
                                                        {item.variant}
                                                    </Text>
                                                ) : null}
                                                <Text style={styles.orderItemPriceUnit}>
                                                    {qty}x · Rp {item.price.toLocaleString('id-ID')}
                                                </Text>
                                            </View>
                                            <Text style={styles.orderItemTotal}>
                                                Rp {(item.price * qty).toLocaleString('id-ID')}
                                            </Text>
                                        </View>
                                    );
                                })
                            )}
                        </View>

                        {visibleErrors.orderSummary ? (
                            <Text style={styles.errorText}>{visibleErrors.orderSummary}</Text>
                        ) : null}

                        <View style={styles.summaryFooter}>
                            <Text style={styles.summaryCount}>
                                Total {totalBouquets} buket
                            </Text>
                            <Text style={styles.summaryPrice}>
                                Rp {totalPrice.toLocaleString('id-ID')}
                            </Text>
                        </View>
                    </View>

                    {/* 3. Kartu Ucapan (Opsional) */}
                    <View
                        style={[
                            styles.card,
                            (visibleErrors.recipientName || visibleErrors.cardMessage) &&
                                styles.cardError,
                        ]}
                    >
                        <Text style={styles.cardTitle}>Kartu Ucapan (Opsional)</Text>
                        <View style={styles.rowBetween}>
                            <Text style={styles.toggleLabel}>Tambah Kartu Ucapan</Text>
                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={() => {
                                    setHasInteracted(true);
                                    setIsCardActive(!isCardActive);
                                }}
                                style={[
                                    styles.togglePill,
                                    isCardActive ? styles.togglePillActive : styles.togglePillInactive,
                                ]}
                            >
                                <Text style={styles.togglePillText}>
                                    {isCardActive ? 'Aktif' : 'Nonaktif'}
                                </Text>
                            </TouchableOpacity>
                        </View>

                        {isCardActive ? (
                            <View style={styles.cardInputsWrapper}>
                                <View>
                                    <Text style={styles.inputLabel}>Nama Penerima *</Text>
                                    <TextInput
                                        value={recipientName}
                                        onChangeText={(text) => {
                                            setHasInteracted(true);
                                            setRecipientName(text);
                                        }}
                                        placeholder="Masukkan nama penerima..."
                                        placeholderTextColor="#A83F6880"
                                        style={[
                                            styles.textInput,
                                            visibleErrors.recipientName && styles.inputError,
                                        ]}
                                    />
                                    {visibleErrors.recipientName ? (
                                        <Text style={styles.errorText}>
                                            {visibleErrors.recipientName}
                                        </Text>
                                    ) : null}
                                </View>

                                <View>
                                    <Text style={styles.inputLabel}>Pesan Ucapan *</Text>
                                    <TextInput
                                        value={cardMessage}
                                        onChangeText={(text) => {
                                            setHasInteracted(true);
                                            setCardMessage(text);
                                        }}
                                        placeholder="Tulis ucapan manis di sini..."
                                        placeholderTextColor="#A83F6880"
                                        multiline
                                        numberOfLines={3}
                                        textAlignVertical="top"
                                        style={[
                                            styles.textInput,
                                            styles.textArea,
                                            visibleErrors.cardMessage && styles.inputError,
                                        ]}
                                    />
                                    {visibleErrors.cardMessage ? (
                                        <Text style={styles.errorText}>
                                            {visibleErrors.cardMessage}
                                        </Text>
                                    ) : null}
                                </View>
                            </View>
                        ) : null}
                    </View>

                    {/* 4. Jadwal Pengambilan di Toko */}
                    <View
                        style={[
                            styles.card,
                            (visibleErrors.pickupDate || visibleErrors.pickupTime) &&
                                styles.cardError,
                        ]}
                    >
                        <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                            Jadwal Pengambilan di Toko
                        </Text>
                        <View style={styles.scheduleGrid}>
                            <View style={styles.scheduleCol}>
                                <Text style={styles.inputLabel}>Tanggal Pengambilan *</Text>
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={openDatePicker}
                                    style={[
                                        styles.pickerButton,
                                        visibleErrors.pickupDate && styles.inputError,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.pickerButtonText,
                                            !pickupDate && styles.pickerPlaceholder,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {formattedPickupDate || 'Pilih tanggal'}
                                    </Text>
                                    <Calendar size={15} color="#A83F68" />
                                </TouchableOpacity>
                                {visibleErrors.pickupDate ? (
                                    <Text style={styles.errorText}>
                                        {visibleErrors.pickupDate}
                                    </Text>
                                ) : null}
                            </View>

                            <View style={styles.scheduleCol}>
                                <Text style={styles.inputLabel}>Jam Pengambilan *</Text>
                                <TouchableOpacity
                                    activeOpacity={0.8}
                                    onPress={() => setShowPickupTimeOptions(true)}
                                    style={[
                                        styles.pickerButton,
                                        visibleErrors.pickupTime && styles.inputError,
                                    ]}
                                >
                                    <Text
                                        style={[
                                            styles.pickerButtonText,
                                            !pickupTime && styles.pickerPlaceholder,
                                        ]}
                                        numberOfLines={1}
                                    >
                                        {selectedTimeLabel || 'Pilih jam'}
                                    </Text>
                                    <ChevronDown size={16} color="#A83F68" />
                                </TouchableOpacity>
                                {visibleErrors.pickupTime ? (
                                    <Text style={styles.errorText}>
                                        {visibleErrors.pickupTime}
                                    </Text>
                                ) : null}
                            </View>
                        </View>
                    </View>

                    {/* 5. Metode Pembayaran */}
                    <View style={[styles.card, visibleErrors.paymentMethod && styles.cardError]}>
                        <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                            Metode Pembayaran (Transfer Manual) *
                        </Text>
                        <View style={styles.paymentList}>
                            {(['DANA', 'GoPay', 'SeaBank'] as const).map((method) => {
                                const isSelected = paymentMethod === method;
                                return (
                                    <TouchableOpacity
                                        key={method}
                                        activeOpacity={0.8}
                                        onPress={() => {
                                            setHasInteracted(true);
                                            setPaymentMethod(method);
                                        }}
                                        style={[
                                            styles.paymentOption,
                                            isSelected && styles.paymentOptionSelected,
                                        ]}
                                    >
                                        <View
                                            style={[
                                                styles.radioOuter,
                                                isSelected && styles.radioOuterSelected,
                                            ]}
                                        >
                                            {isSelected ? <View style={styles.radioInner} /> : null}
                                        </View>
                                        <Text style={styles.paymentOptionText}>{method}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>

                        {visibleErrors.paymentMethod ? (
                            <Text style={styles.errorText}>{visibleErrors.paymentMethod}</Text>
                        ) : null}

                        <View style={styles.destinationWrapper}>
                            <Text style={styles.destinationLabel}>
                                Nomor tujuan {paymentMethod ? `(${paymentMethod})` : ''}
                            </Text>
                            <View style={styles.destinationBox}>
                                <Text style={styles.destinationNumber}>
                                    {getPaymentDestinationNumber()}
                                </Text>
                            </View>
                        </View>
                    </View>

                    {/* 6. Unggah Bukti Pembayaran */}
                    <View style={[styles.card, visibleErrors.paymentProof && styles.cardError]}>
                        <Text style={[styles.cardTitle, { marginBottom: 10 }]}>
                            Unggah Bukti Pembayaran *
                        </Text>
                        <View
                            style={[
                                styles.uploadOuterBox,
                                visibleErrors.paymentProof && styles.uploadOuterBoxError,
                            ]}
                        >
                            <View style={styles.uploadIconCircle}>
                                <Upload size={20} color="#A83F68" />
                            </View>

                            <TouchableOpacity
                                activeOpacity={0.8}
                                onPress={handlePickImage}
                                style={styles.pickImageButton}
                            >
                                <Text style={styles.pickImageButtonText}>Pilih Gambar</Text>
                            </TouchableOpacity>

                            <View style={styles.previewBox}>
                                {selectedFile ? (
                                    <View style={styles.previewContent}>
                                        <Image
                                            source={{ uri: selectedFile.uri }}
                                            style={styles.previewImage}
                                            resizeMode="contain"
                                        />
                                        <Text style={styles.previewFileName} numberOfLines={1}>
                                            {selectedFile.name}
                                        </Text>
                                        <TouchableOpacity onPress={handleRemoveFile}>
                                            <Text style={styles.removeFileText}>Hapus gambar</Text>
                                        </TouchableOpacity>
                                    </View>
                                ) : (
                                    <Text style={styles.previewPlaceholder}>
                                        Belum ada gambar terpilih
                                    </Text>
                                )}
                            </View>

                            <Text style={styles.uploadHint}>
                                Pastikan nominal dan bukti transfer terlihat jelas.
                            </Text>
                        </View>

                        {visibleErrors.paymentProof ? (
                            <Text style={styles.errorText}>{visibleErrors.paymentProof}</Text>
                        ) : null}
                    </View>
                </ScrollView>

                {/* Bottom Sticky Footer */}
                <View style={styles.footer}>
                    <View>
                        <Text style={styles.footerLabel}>Total Pembayaran</Text>
                        <Text style={styles.footerPrice}>
                            Rp {totalPrice.toLocaleString('id-ID')}
                        </Text>
                    </View>

                    <TouchableOpacity
                        activeOpacity={0.85}
                        onPress={handleSubmitOrder}
                        disabled={isSubmitting}
                        style={[
                            styles.submitButton,
                            isSubmitting && styles.submitButtonDisabled,
                        ]}
                    >
                        <Text style={styles.submitButtonText}>
                            {isSubmitting ? 'Menyimpan Pesanan...' : 'Buat Pesanan'}
                        </Text>
                    </TouchableOpacity>
                </View>

                {/* Validation Popup Modal */}
                <Modal
                    visible={Boolean(validationPopupMessage)}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setValidationPopupMessage(null)}
                >
                    <View style={styles.modalBackdrop}>
                        <View style={styles.modalCard}>
                            <View style={styles.alertCircle}>
                                <Text style={styles.alertCircleText}>!</Text>
                            </View>
                            <Text style={styles.modalTitle}>Data Belum Lengkap</Text>
                            <Text style={styles.modalMessage}>
                                {validationPopupMessage}
                            </Text>
                            <TouchableOpacity
                                activeOpacity={0.85}
                                onPress={() => setValidationPopupMessage(null)}
                                style={styles.modalPrimaryButton}
                            >
                                <Text style={styles.modalPrimaryButtonText}>Oke, Lengkapi</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </Modal>

                {/* Date Picker Modal */}
                <Modal
                    visible={showDatePicker}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowDatePicker(false)}
                >
                    <Pressable
                        style={styles.modalBackdrop}
                        onPress={() => setShowDatePicker(false)}
                    >
                        <Pressable
                            style={styles.calendarCard}
                            onPress={(e) => e.stopPropagation()}
                        >
                            <View style={styles.calendarHeader}>
                                <View>
                                    <Text style={styles.calendarOverline}>
                                        TANGGAL PENGAMBILAN
                                    </Text>
                                    <Text style={styles.calendarMonthTitle}>
                                        {formatMonthYearId(calendarMonth)}
                                    </Text>
                                </View>
                                <View style={styles.calendarNavGroup}>
                                    <TouchableOpacity
                                        onPress={() =>
                                            setCalendarMonth(
                                                new Date(
                                                    calendarMonth.getFullYear(),
                                                    calendarMonth.getMonth() - 1,
                                                    1
                                                )
                                            )
                                        }
                                        style={styles.calendarNavButton}
                                    >
                                        <ChevronLeft size={18} color="#A83F68" />
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        onPress={() =>
                                            setCalendarMonth(
                                                new Date(
                                                    calendarMonth.getFullYear(),
                                                    calendarMonth.getMonth() + 1,
                                                    1
                                                )
                                            )
                                        }
                                        style={styles.calendarNavButton}
                                    >
                                        <ChevronRight size={18} color="#A83F68" />
                                    </TouchableOpacity>
                                </View>
                            </View>

                            <View style={styles.calendarWeekRow}>
                                {DAY_HEADERS_ID.map((day) => (
                                    <View key={day} style={styles.calendarCell}>
                                        <Text style={styles.calendarDayHeaderText}>{day}</Text>
                                    </View>
                                ))}
                            </View>

                            {calendarWeeks.map((week, weekIndex) => (
                                <View key={weekIndex} style={styles.calendarWeekRow}>
                                    {week.map((date) => {
                                        const dateValue = getDateValue(date);
                                        const isSelected = dateValue === pickupDate;
                                        const isOutsideMonth =
                                            date.getMonth() !== calendarMonth.getMonth();

                                        return (
                                            <TouchableOpacity
                                                key={dateValue}
                                                activeOpacity={0.7}
                                                onPress={() => {
                                                    setHasInteracted(true);
                                                    setPickupDate(dateValue);
                                                    setShowDatePicker(false);
                                                }}
                                                style={[
                                                    styles.calendarCell,
                                                    styles.calendarDayButton,
                                                    isSelected && styles.calendarDayButtonSelected,
                                                ]}
                                            >
                                                <Text
                                                    style={[
                                                        styles.calendarDayText,
                                                        isOutsideMonth && styles.calendarDayOutside,
                                                        isSelected && styles.calendarDayTextSelected,
                                                    ]}
                                                >
                                                    {date.getDate()}
                                                </Text>
                                            </TouchableOpacity>
                                        );
                                    })}
                                </View>
                            ))}

                            <View style={styles.calendarFooter}>
                                <TouchableOpacity
                                    onPress={() => {
                                        setPickupDate('');
                                        setShowDatePicker(false);
                                    }}
                                    style={styles.calendarFooterButton}
                                >
                                    <Text style={styles.calendarFooterText}>Hapus tanggal</Text>
                                </TouchableOpacity>
                                <TouchableOpacity
                                    onPress={() => {
                                        setHasInteracted(true);
                                        setPickupDate(getDateValue(today));
                                        setShowDatePicker(false);
                                    }}
                                    style={styles.calendarFooterButton}
                                >
                                    <Text style={styles.calendarFooterText}>Hari ini</Text>
                                </TouchableOpacity>
                            </View>
                        </Pressable>
                    </Pressable>
                </Modal>

                {/* Pickup Time Picker Modal */}
                <Modal
                    visible={showPickupTimeOptions}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowPickupTimeOptions(false)}
                >
                    <Pressable
                        style={styles.modalBackdrop}
                        onPress={() => setShowPickupTimeOptions(false)}
                    >
                        <Pressable
                            style={styles.timeModalCard}
                            onPress={(e) => e.stopPropagation()}
                        >
                            <Text style={styles.timeModalTitle}>Pilih Jam Pengambilan</Text>
                            <ScrollView
                                style={styles.timeListScroll}
                                showsVerticalScrollIndicator
                            >
                                {PICKUP_TIME_OPTIONS.map(({ value, label }) => {
                                    const isSelected = pickupTime === value;
                                    return (
                                        <TouchableOpacity
                                            key={value}
                                            activeOpacity={0.7}
                                            onPress={() => {
                                                setHasInteracted(true);
                                                setPickupTime(value);
                                                setShowPickupTimeOptions(false);
                                            }}
                                            style={[
                                                styles.timeOptionRow,
                                                isSelected && styles.timeOptionRowSelected,
                                            ]}
                                        >
                                            <Text
                                                style={[
                                                    styles.timeOptionText,
                                                    isSelected && styles.timeOptionTextSelected,
                                                ]}
                                            >
                                                {label}
                                            </Text>
                                        </TouchableOpacity>
                                    );
                                })}
                            </ScrollView>
                        </Pressable>
                    </Pressable>
                </Modal>

                {/* Success Popup Modal */}
                <Modal
                    visible={showSuccessModal}
                    transparent
                    animationType="fade"
                    onRequestClose={() => setShowSuccessModal(false)}
                >
                    <View style={styles.modalBackdrop}>
                        <View style={styles.modalCard}>
                            <View style={styles.successCircle}>
                                <Text style={{ fontSize: 26 }}>🌸</Text>
                            </View>
                            <Text style={styles.successTitle}>Pesanan Berhasil!</Text>
                            <Text style={styles.orderNumberText}>{orderNumber}</Text>
                            <Text style={styles.successMessage}>
                                Terima kasih,{' '}
                                <Text style={styles.boldText}>
                                    {recipientName || customerName || 'Pelanggan'}
                                </Text>
                                . Admin kami akan segera memverifikasi bukti pembayaran Anda.
                            </Text>

                            <View style={styles.successActions}>
                                <TouchableOpacity
                                    activeOpacity={0.85}
                                    onPress={() => {
                                        setShowSuccessModal(false);
                                        try {
                                            router.replace('/user/pesanan' as any);
                                        } catch {
                                            // fallback
                                        }
                                    }}
                                    style={styles.modalPrimaryButton}
                                >
                                    <Text style={styles.modalPrimaryButtonText}>
                                        Lihat Status Pesanan
                                    </Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    activeOpacity={0.85}
                                    onPress={() => {
                                        setShowSuccessModal(false);
                                        try {
                                            router.replace('/user/Katalog' as any);
                                        } catch {
                                            // fallback
                                        }
                                    }}
                                    style={styles.modalSecondaryButton}
                                >
                                    <Text style={styles.modalSecondaryButtonText}>
                                        Kembali ke Beranda
                                    </Text>
                                </TouchableOpacity>
                            </View>
                        </View>
                    </View>
                </Modal>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: '#FFF8F0',
    },
    container: {
        flex: 1,
        backgroundColor: '#FFF8F0',
    },
    header: {
        position: 'relative',
        alignItems: 'center',
        justifyContent: 'center',
        height: 60,
        paddingHorizontal: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#E8A6BD',
        backgroundColor: '#FFF8F0',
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
    headerTitle: {
        fontSize: 22,
        fontWeight: '600',
        color: '#A83F68',
    },
    headerSubtitle: {
        fontSize: 12,
        color: '#A83F68',
        opacity: 0.85,
        marginTop: 1,
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 16,
        paddingTop: 14,
        paddingBottom: 24,
        gap: 14,
    },
    card: {
        backgroundColor: '#FFFFFF',
        padding: 16,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E8A6BD',
    },
    cardError: {
        borderColor: '#D9385A',
    },
    cardTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#A83F68',
        marginBottom: 8,
    },
    rowBetween: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    labelMuted: {
        fontSize: 11,
        color: '#A83F68',
        opacity: 0.8,
    },
    badge: {
        backgroundColor: '#E8A6BD',
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 10,
    },
    badgeText: {
        color: '#FFF8F0',
        fontSize: 10,
        fontWeight: '600',
    },
    customerNameText: {
        fontSize: 13,
        fontWeight: '600',
        color: '#A83F68',
        marginTop: 3,
        marginBottom: 8,
    },
    customerPhoneText: {
        fontSize: 13,
        fontWeight: '500',
        color: '#A83F68',
        marginTop: 3,
    },
    errorText: {
        color: '#D9385A',
        fontSize: 11,
        fontWeight: '500',
        marginTop: 5,
        lineHeight: 16,
    },
    itemList: {
        gap: 10,
    },
    emptyCartBox: {
        alignItems: 'center',
        paddingVertical: 16,
        paddingHorizontal: 8,
    },
    emptyCartText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#A83F68',
        textAlign: 'center',
    },
    emptyCartButton: {
        marginTop: 10,
        backgroundColor: '#A83F68',
        paddingVertical: 8,
        paddingHorizontal: 16,
        borderRadius: 12,
    },
    emptyCartButtonText: {
        color: '#FFF8F0',
        fontSize: 11,
        fontWeight: '600',
    },
    orderItemRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
    },
    orderItemImage: {
        width: 48,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#F7E6E6',
    },
    orderItemPlaceholder: {
        width: 48,
        height: 48,
        borderRadius: 10,
        backgroundColor: '#F7E6E6',
        alignItems: 'center',
        justifyContent: 'center',
    },
    orderItemInfo: {
        flex: 1,
        minWidth: 0,
    },
    orderItemName: {
        fontSize: 13,
        fontWeight: '600',
        color: '#A83F68',
    },
    orderItemVariant: {
        fontSize: 10,
        color: '#A83F68',
        opacity: 0.8,
        marginTop: 2,
    },
    orderItemPriceUnit: {
        fontSize: 11,
        color: '#A83F68',
        marginTop: 2,
    },
    orderItemTotal: {
        fontSize: 12,
        fontWeight: '600',
        color: '#A83F68',
    },
    summaryFooter: {
        borderTopWidth: 1,
        borderTopColor: '#EED7D8',
        marginTop: 12,
        paddingTop: 10,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    summaryCount: {
        fontSize: 11,
        color: '#A83F68',
        opacity: 0.8,
    },
    summaryPrice: {
        fontSize: 16,
        fontWeight: '700',
        color: '#A83F68',
    },
    toggleLabel: {
        fontSize: 12,
        color: '#A83F68',
        opacity: 0.85,
    },
    togglePill: {
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 12,
    },
    togglePillActive: {
        backgroundColor: '#A83F68',
    },
    togglePillInactive: {
        backgroundColor: '#D0C2C7',
    },
    togglePillText: {
        color: '#FFF8F0',
        fontSize: 10,
        fontWeight: '600',
    },
    cardInputsWrapper: {
        marginTop: 10,
        gap: 8,
    },
    inputLabel: {
        fontSize: 10,
        color: '#A83F68',
        opacity: 0.8,
        marginBottom: 4,
    },
    textInput: {
        width: '100%',
        paddingHorizontal: 12,
        paddingVertical: 8,
        fontSize: 12,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: '#E8A6BD',
        backgroundColor: '#FFF8F0',
        color: '#A83F68',
    },
    textArea: {
        minHeight: 68,
    },
    inputError: {
        borderColor: '#D9385A',
    },
    scheduleGrid: {
        flexDirection: 'row',
        gap: 8,
    },
    scheduleCol: {
        flex: 1,
    },
    pickerButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        height: 38,
        borderWidth: 1,
        borderColor: '#E8A6BD',
        paddingHorizontal: 10,
        borderRadius: 10,
        backgroundColor: '#FFF8F0',
        gap: 6,
    },
    pickerButtonText: {
        flex: 1,
        fontSize: 11,
        color: '#A83F68',
    },
    pickerPlaceholder: {
        color: '#A83F6880',
    },
    paymentList: {
        gap: 8,
    },
    paymentOption: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10,
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E8A6BD',
        backgroundColor: '#FFFFFF',
    },
    paymentOptionSelected: {
        borderColor: '#A83F68',
        backgroundColor: '#F7E6E6',
    },
    radioOuter: {
        width: 16,
        height: 16,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#C4B5BC',
        alignItems: 'center',
        justifyContent: 'center',
    },
    radioOuterSelected: {
        borderColor: '#A83F68',
    },
    radioInner: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#A83F68',
    },
    paymentOptionText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#A83F68',
    },
    destinationWrapper: {
        marginTop: 12,
    },
    destinationLabel: {
        fontSize: 11,
        color: '#A83F68',
        opacity: 0.8,
        marginBottom: 4,
    },
    destinationBox: {
        borderWidth: 1,
        borderColor: '#E8A6BD',
        paddingVertical: 10,
        paddingHorizontal: 14,
        borderRadius: 12,
        backgroundColor: '#FFF8F0',
    },
    destinationNumber: {
        fontWeight: '600',
        color: '#A83F68',
        fontSize: 13,
    },
    uploadOuterBox: {
        borderWidth: 1.5,
        borderStyle: 'dashed',
        borderColor: '#A83F68',
        padding: 16,
        borderRadius: 16,
        alignItems: 'center',
        backgroundColor: '#FFFFFF',
    },
    uploadOuterBoxError: {
        borderColor: '#D9385A',
    },
    uploadIconCircle: {
        width: 38,
        height: 38,
        borderRadius: 19,
        backgroundColor: '#F7E6E6',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 8,
    },
    pickImageButton: {
        backgroundColor: '#A83F68',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 10,
    },
    pickImageButtonText: {
        color: '#FFF8F0',
        fontSize: 11,
        fontWeight: '600',
    },
    previewBox: {
        width: '100%',
        borderWidth: 1,
        borderStyle: 'dashed',
        borderColor: '#E8A6BD',
        borderRadius: 12,
        padding: 12,
        backgroundColor: '#F7E6E6',
        marginTop: 12,
        minHeight: 65,
        alignItems: 'center',
        justifyContent: 'center',
    },
    previewContent: {
        alignItems: 'center',
        gap: 6,
        width: '100%',
    },
    previewImage: {
        width: 140,
        height: 90,
        borderRadius: 8,
    },
    previewFileName: {
        fontSize: 10,
        color: '#A83F68',
        fontWeight: '600',
        maxWidth: '90%',
    },
    removeFileText: {
        color: '#A83F68',
        fontSize: 11,
        textDecorationLine: 'underline',
    },
    previewPlaceholder: {
        fontSize: 11,
        color: '#A83F68',
        opacity: 0.6,
    },
    uploadHint: {
        fontSize: 10,
        color: '#A83F68',
        marginTop: 8,
        opacity: 0.8,
        textAlign: 'center',
    },
    footer: {
        backgroundColor: '#FFF8F0',
        borderTopWidth: 1,
        borderTopColor: '#EED7D8',
        paddingVertical: 12,
        paddingHorizontal: 20,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
    },
    footerLabel: {
        fontSize: 10,
        color: '#A83F68',
        opacity: 0.85,
    },
    footerPrice: {
        fontSize: 18,
        fontWeight: '700',
        color: '#A83F68',
        marginTop: 1,
    },
    submitButton: {
        backgroundColor: '#A83F68',
        paddingVertical: 12,
        paddingHorizontal: 24,
        borderRadius: 14,
    },
    submitButtonDisabled: {
        opacity: 0.7,
    },
    submitButtonText: {
        color: '#FFF8F0',
        fontWeight: '600',
        fontSize: 13,
    },
    modalBackdrop: {
        flex: 1,
        backgroundColor: 'rgba(42, 24, 31, 0.45)',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 20,
    },
    modalCard: {
        backgroundColor: '#FFF8F0',
        borderRadius: 22,
        paddingVertical: 22,
        paddingHorizontal: 20,
        width: '100%',
        maxWidth: 340,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E8A6BD',
    },
    alertCircle: {
        width: 50,
        height: 50,
        borderRadius: 25,
        backgroundColor: '#FDECEF',
        borderWidth: 1.5,
        borderColor: '#E8A6BD',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
    },
    alertCircleText: {
        fontSize: 22,
        color: '#D9385A',
        fontWeight: '700',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#A83F68',
        marginBottom: 8,
    },
    modalMessage: {
        fontSize: 12,
        color: '#49343C',
        lineHeight: 18,
        textAlign: 'center',
        marginBottom: 16,
    },
    modalPrimaryButton: {
        width: '100%',
        backgroundColor: '#A83F68',
        paddingVertical: 11,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalPrimaryButtonText: {
        color: '#FFF8F0',
        fontWeight: '600',
        fontSize: 12,
    },
    modalSecondaryButton: {
        width: '100%',
        backgroundColor: 'transparent',
        borderWidth: 1,
        borderColor: '#E8A6BD',
        paddingVertical: 10,
        paddingHorizontal: 16,
        borderRadius: 12,
        alignItems: 'center',
    },
    modalSecondaryButtonText: {
        color: '#A83F68',
        fontWeight: '600',
        fontSize: 12,
    },
    calendarCard: {
        width: '100%',
        maxWidth: 340,
        padding: 18,
        borderWidth: 1,
        borderColor: '#E8A6BD',
        borderRadius: 20,
        backgroundColor: '#FFF8F0',
    },
    calendarHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: 14,
    },
    calendarOverline: {
        color: '#A83F68',
        fontSize: 10,
        opacity: 0.75,
    },
    calendarMonthTitle: {
        color: '#71324D',
        fontSize: 16,
        fontWeight: '600',
        marginTop: 2,
    },
    calendarNavGroup: {
        flexDirection: 'row',
        gap: 6,
    },
    calendarNavButton: {
        width: 34,
        height: 34,
        borderWidth: 1,
        borderColor: '#E8A6BD',
        borderRadius: 10,
        backgroundColor: '#FFFFFF',
        alignItems: 'center',
        justifyContent: 'center',
    },
    calendarWeekRow: {
        flexDirection: 'row',
        marginBottom: 4,
    },
    calendarCell: {
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
    },
    calendarDayHeaderText: {
        paddingVertical: 6,
        color: '#A83F68',
        fontSize: 10,
        fontWeight: '600',
    },
    calendarDayButton: {
        height: 36,
        borderRadius: 10,
        borderWidth: 1,
        borderColor: 'transparent',
    },
    calendarDayButtonSelected: {
        borderColor: '#A83F68',
        backgroundColor: '#A83F68',
    },
    calendarDayText: {
        fontSize: 12,
        color: '#49343C',
    },
    calendarDayOutside: {
        color: '#C39AA9',
    },
    calendarDayTextSelected: {
        color: '#FFFFFF',
        fontWeight: '600',
    },
    calendarFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        borderTopWidth: 1,
        borderTopColor: '#F0DCE2',
        marginTop: 12,
        paddingTop: 10,
    },
    calendarFooterButton: {
        paddingVertical: 6,
        paddingHorizontal: 4,
    },
    calendarFooterText: {
        color: '#A83F68',
        fontSize: 11,
        fontWeight: '600',
    },
    timeModalCard: {
        width: '100%',
        maxWidth: 300,
        backgroundColor: '#FFF8F0',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E8A6BD',
        overflow: 'hidden',
        paddingTop: 14,
    },
    timeModalTitle: {
        fontSize: 15,
        fontWeight: '600',
        color: '#A83F68',
        textAlign: 'center',
        marginBottom: 10,
        paddingHorizontal: 16,
    },
    timeListScroll: {
        maxHeight: 280,
    },
    timeOptionRow: {
        paddingVertical: 11,
        paddingHorizontal: 18,
        borderTopWidth: 1,
        borderTopColor: '#F0DCE2',
    },
    timeOptionRowSelected: {
        backgroundColor: '#F7E6E6',
    },
    timeOptionText: {
        fontSize: 13,
        color: '#A83F68',
    },
    timeOptionTextSelected: {
        fontWeight: '700',
    },
    successCircle: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: '#F7E6E6',
        borderWidth: 2,
        borderColor: '#E8A6BD',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 14,
    },
    successTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#A83F68',
    },
    orderNumberText: {
        fontSize: 12,
        fontWeight: '600',
        color: '#A83F68',
        marginTop: 4,
        marginBottom: 10,
    },
    successMessage: {
        fontSize: 12,
        color: '#A83F68',
        lineHeight: 18,
        textAlign: 'center',
        marginBottom: 18,
        opacity: 0.85,
    },
    boldText: {
        fontWeight: '700',
    },
    successActions: {
        width: '100%',
        gap: 8,
    },
});
