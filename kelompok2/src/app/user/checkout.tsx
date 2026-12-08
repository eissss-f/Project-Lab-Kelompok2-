import React, { useState, useEffect, useMemo } from 'react';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { ChevronDown } from 'lucide-react-native';
import { ScrollView } from 'react-native';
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

const POPPINS_FONT = "'Poppins', -apple-system, BlinkMacSystemFont, sans-serif";
const PICKUP_TIME_OPTIONS = Array.from({ length: 14 }, (_, index) => {
    const hour = String(index + 8).padStart(2, '0');
    return { value: `${hour}:00`, label: `${hour}.00` };
});

const getDateValue = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

const parseDateValue = (value: string) => {
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
};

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
        const today = new Date();
        return new Date(today.getFullYear(), today.getMonth(), 1);
    });
    const [pickupTime, setPickupTime] = useState<string>('');
    const [showPickupTimeOptions, setShowPickupTimeOptions] = useState<boolean>(false);
    const [paymentMethod, setPaymentMethod] = useState<'DANA' | 'GoPay' | 'SeaBank' | ''>('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);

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
            const today = new Date();
            const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
            if (pickupDate < todayStr) {
                errors.pickupDate = 'Tanggal pengambilan tidak boleh sebelum hari ini.';
            }
        }

        if (!pickupTime.trim()) {
            errors.pickupTime = 'Jam pengambilan wajib dipilih.';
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
    const formattedPickupDate = pickupDate
        ? new Intl.DateTimeFormat('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        }).format(parseDateValue(pickupDate))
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

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setHasInteracted(true);
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];

            if (!file.type.startsWith('image/')) {
                const msg = 'File harus berupa gambar (JPG, PNG, atau WEBP).';
                setFileValidationError(msg);
                setValidationPopupMessage(msg);
                e.target.value = '';
                return;
            }

            if (file.size > 5 * 1024 * 1024) {
                const msg = 'Ukuran file bukti pembayaran maksimal 5 MB.';
                setFileValidationError(msg);
                setValidationPopupMessage(msg);
                e.target.value = '';
                return;
            }

            setFileValidationError(null);
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleRemoveFile = () => {
        setHasInteracted(true);
        setFileValidationError(null);
        setSelectedFile(null);
        if (previewUrl) {
            URL.revokeObjectURL(previewUrl);
            setPreviewUrl(null);
        }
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

        if (isSubmitting) return;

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
                selectedFile!.name.split('.').pop()?.toLowerCase() || 'jpg';

            const filePath = `${user.id}/${Date.now()}.${fileExtension}`;

            const { data: uploadData, error: uploadError } = await supabase.storage
                .from('payment-proofs')
                .upload(filePath, selectedFile!, {
                    contentType: selectedFile!.type || 'image/jpeg',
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

    const errorTextStyle: React.CSSProperties = {
        color: '#D9385A',
        fontSize: '11px',
        fontWeight: 500,
        marginTop: '5px',
        display: 'block',
        lineHeight: 1.4,
        fontFamily: POPPINS_FONT,
    };

    return (
        <div style={{
            width: '100%',
            flex: 1,
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            backgroundColor: '#FFF8F0',
            fontFamily: POPPINS_FONT,
            boxSizing: 'border-box',
            overflow: 'hidden',
            position: 'relative'
        }}>

            {/* Header */}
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
                flexShrink: 0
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
                        boxSizing: 'border-box',
                        fontFamily: POPPINS_FONT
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
                    Checkout
                </h1>
                <span style={{ fontSize: '12px', color: '#A83F68', opacity: 0.85, marginTop: '2px', fontFamily: POPPINS_FONT }}>
                    ra_scrafts.id
                </span>
            </div>

            {/* Scrollable Form Body */}
            <div style={{
                flex: 1,
                overflowY: 'auto',
                padding: '14px 16px 20px 16px',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px',
                boxSizing: 'border-box',
                fontFamily: POPPINS_FONT
            }}>

                {/* 1. Data Pemesan */}
                <div style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '20px',
                    border: visibleErrors.customer ? '1px solid #D9385A' : '1px solid #E8A6BD',
                    boxShadow: '0 2px 6px rgba(168, 63, 104, 0.03)'
                }}>
                    <h2 style={{
                        fontSize: '15px',
                        fontFamily: POPPINS_FONT,
                        fontWeight: 600,
                        color: '#A83F68',
                        margin: '0 0 8px 0'
                    }}>
                        Data Pemesan
                    </h2>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: '#A83F68', opacity: 0.8 }}>Nama Pemesan *</span>
                        <span style={{
                            backgroundColor: '#E8A6BD',
                            color: '#FFF8F0',
                            padding: '2px 8px',
                            borderRadius: '10px',
                            fontSize: '10px',
                            fontWeight: 600
                        }}>
                            Dari akun
                        </span>
                    </div>
                    <p style={{ fontSize: '13px', fontWeight: 600, color: '#A83F68', margin: '3px 0 8px 0' }}>
                        {customerName}
                    </p>
                    <span style={{ fontSize: '11px', color: '#A83F68', display: 'block', opacity: 0.8 }}>No. HP *</span>
                    <p style={{ fontSize: '13px', fontWeight: 500, color: '#A83F68', margin: '3px 0 0 0' }}>
                        {customerPhone}
                    </p>
                    {visibleErrors.customer && <span style={errorTextStyle}>{visibleErrors.customer}</span>}
                </div>

                {/* 2. Ringkasan Pesanan */}
                <div style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '20px',
                    border: visibleErrors.orderSummary ? '1px solid #D9385A' : '1px solid #E8A6BD',
                    boxShadow: '0 2px 6px rgba(168, 63, 104, 0.03)'
                }}>
                    <h2 style={{
                        fontSize: '15px',
                        fontFamily: POPPINS_FONT,
                        fontWeight: 600,
                        color: '#A83F68',
                        margin: '0 0 12px 0'
                    }}>
                        Ringkasan Pesanan
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                        {cartSummary.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '16px 8px', color: '#A83F68' }}>
                                <p style={{ fontSize: '12px', margin: 0, fontWeight: 500 }}>
                                    Belum ada produk yang dipilih untuk checkout.
                                </p>
                                <button
                                    type="button"
                                    onClick={handleBack}
                                    style={{
                                        marginTop: '10px',
                                        backgroundColor: '#A83F68',
                                        color: '#FFF8F0',
                                        border: 'none',
                                        padding: '7px 16px',
                                        borderRadius: '12px',
                                        fontSize: '11px',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        fontFamily: POPPINS_FONT
                                    }}
                                >
                                    Kembali ke Keranjang
                                </button>
                            </div>
                        ) : (
                            cartSummary.map((item: CartItem) => {
                                const qty = item.quantity ?? item.qty ?? 1;
                                return (
                                    <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                        {item.image ? (
                                            <img
                                                src={item.image}
                                                alt={item.name}
                                                style={{
                                                    width: '48px',
                                                    height: '48px',
                                                    objectFit: 'cover',
                                                    borderRadius: '10px',
                                                    flexShrink: 0,
                                                    backgroundColor: '#F7E6E6'
                                                }}
                                            />
                                        ) : (
                                            <div style={{
                                                width: '48px',
                                                height: '48px',
                                                borderRadius: '10px',
                                                backgroundColor: '#F7E6E6',
                                                display: 'flex',
                                                alignItems: 'center',
                                                justifyContent: 'center',
                                                fontSize: '18px',
                                                flexShrink: 0
                                            }}>🌸</div>
                                        )}
                                        <div style={{ flex: 1, minWidth: 0 }}>
                                            <h3 style={{
                                                fontSize: '13px',
                                                fontFamily: POPPINS_FONT,
                                                fontWeight: 600,
                                                color: '#A83F68',
                                                margin: 0,
                                                whiteSpace: 'nowrap',
                                                overflow: 'hidden',
                                                textOverflow: 'ellipsis'
                                            }}>
                                                {item.name}
                                            </h3>
                                            <p style={{ fontSize: '10px', color: '#A83F68', margin: '2px 0 0 0', opacity: 0.8 }}>
                                                {item.variant}
                                            </p>
                                            <p style={{ fontSize: '11px', color: '#A83F68', margin: '2px 0 0 0' }}>
                                                {qty}x · Rp {item.price.toLocaleString('id-ID')}
                                            </p>
                                        </div>
                                        <span style={{ fontSize: '12px', fontWeight: 600, color: '#A83F68', flexShrink: 0 }}>
                                            Rp {(item.price * qty).toLocaleString('id-ID')}
                                        </span>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {visibleErrors.orderSummary && (
                        <span style={errorTextStyle}>{visibleErrors.orderSummary}</span>
                    )}

                    <div style={{
                        borderTop: '1px solid #EED7D8',
                        marginTop: '12px',
                        paddingTop: '10px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center'
                    }}>
                        <span style={{ fontSize: '11px', color: '#A83F68', opacity: 0.8 }}>
                            Total {totalBouquets} buket
                        </span>
                        <span style={{ fontSize: '16px', fontWeight: 700, color: '#A83F68' }}>
                            Rp {totalPrice.toLocaleString('id-ID')}
                        </span>
                    </div>
                </div>

                {/* 3. Kartu Ucapan (Opsional) */}
                <div style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '20px',
                    border: (visibleErrors.recipientName || visibleErrors.cardMessage)
                        ? '1px solid #D9385A'
                        : '1px solid #E8A6BD',
                    boxShadow: '0 2px 6px rgba(168, 63, 104, 0.03)'
                }}>
                    <h2 style={{
                        fontSize: '15px',
                        fontFamily: POPPINS_FONT,
                        fontWeight: 600,
                        color: '#A83F68',
                        margin: '0 0 8px 0'
                    }}>
                        Kartu Ucapan (Opsional)
                    </h2>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '12px', color: '#A83F68', opacity: 0.85 }}>Tambah Kartu Ucapan</span>
                        <button
                            type="button"
                            onClick={() => {
                                setHasInteracted(true);
                                setIsCardActive(!isCardActive);
                            }}
                            style={{
                                border: 'none',
                                backgroundColor: isCardActive ? '#A83F68' : '#D0C2C7',
                                color: '#FFF8F0',
                                padding: '3px 12px',
                                borderRadius: '12px',
                                fontSize: '10px',
                                fontWeight: 600,
                                cursor: 'pointer',
                                transition: 'background-color 0.2s ease',
                                fontFamily: POPPINS_FONT
                            }}
                        >
                            {isCardActive ? 'Aktif' : 'Nonaktif'}
                        </button>
                    </div>

                    {isCardActive && (
                        <div style={{ marginTop: '10px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <div>
                                <label style={{ fontSize: '10px', color: '#A83F68', display: 'block', marginBottom: '3px', opacity: 0.8 }}>
                                    Nama Penerima *
                                </label>
                                <input
                                    type="text"
                                    value={recipientName}
                                    onChange={(e) => {
                                        setHasInteracted(true);
                                        setRecipientName(e.target.value);
                                    }}
                                    placeholder="Masukkan nama penerima..."
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        fontSize: '11px',
                                        borderRadius: '10px',
                                        border: visibleErrors.recipientName ? '1px solid #D9385A' : '1px solid #E8A6BD',
                                        backgroundColor: '#FFF8F0',
                                        color: '#A83F68',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                        fontFamily: POPPINS_FONT
                                    }}
                                />
                                {visibleErrors.recipientName && (
                                    <span style={errorTextStyle}>{visibleErrors.recipientName}</span>
                                )}
                            </div>
                            <div>
                                <label style={{ fontSize: '10px', color: '#A83F68', display: 'block', marginBottom: '3px', opacity: 0.8 }}>
                                    Pesan Ucapan *
                                </label>
                                <textarea
                                    rows={2}
                                    value={cardMessage}
                                    onChange={(e) => {
                                        setHasInteracted(true);
                                        setCardMessage(e.target.value);
                                    }}
                                    placeholder="Tulis ucapan manis di sini..."
                                    style={{
                                        width: '100%',
                                        padding: '8px 12px',
                                        fontSize: '11px',
                                        borderRadius: '10px',
                                        border: visibleErrors.cardMessage ? '1px solid #D9385A' : '1px solid #E8A6BD',
                                        backgroundColor: '#FFF8F0',
                                        color: '#A83F68',
                                        resize: 'none',
                                        boxSizing: 'border-box',
                                        outline: 'none',
                                        fontFamily: POPPINS_FONT
                                    }}
                                />
                                {visibleErrors.cardMessage && (
                                    <span style={errorTextStyle}>{visibleErrors.cardMessage}</span>
                                )}
                            </div>
                        </div>
                    )}
                </div>

                {/* 4. Jadwal Pengambilan di Toko */}
                <div style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '20px',
                    border: (visibleErrors.pickupDate || visibleErrors.pickupTime)
                        ? '1px solid #D9385A'
                        : '1px solid #E8A6BD',
                    boxShadow: '0 2px 6px rgba(168, 63, 104, 0.03)'
                }}>
                    <h2 style={{
                        fontSize: '15px',
                        fontFamily: POPPINS_FONT,
                        fontWeight: 600,
                        color: '#A83F68',
                        margin: '0 0 10px 0'
                    }}>
                        Jadwal Pengambilan di Toko
                    </h2>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                        <div>
                            <label style={{ fontSize: '10px', color: '#A83F68', display: 'block', marginBottom: '3px', opacity: 0.8 }}>
                                Tanggal Pengambilan *
                            </label>
                            <button
                                type="button"
                                aria-label={pickupDate
                                    ? `Tanggal pengambilan: ${formattedPickupDate}`
                                    : 'Pilih tanggal pengambilan'}
                                onClick={openDatePicker}
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    width: '100%',
                                    height: '34px',
                                    border: visibleErrors.pickupDate ? '1px solid #D9385A' : '1px solid #E8A6BD',
                                    padding: '0 10px',
                                    borderRadius: '10px',
                                    fontSize: '11px',
                                    color: pickupDate ? '#A83F68' : '#A83F6880',
                                    backgroundColor: '#FFF8F0',
                                    boxSizing: 'border-box',
                                    textAlign: 'left',
                                    fontFamily: POPPINS_FONT,
                                    cursor: 'pointer',
                                }}
                            >
                                <span>{formattedPickupDate || 'Pilih tanggal'}</span>
                                <span aria-hidden="true" style={{ color: '#A83F68', fontSize: '23px', lineHeight: 1 }}>▦</span>
                            </button>
                            {visibleErrors.pickupDate && (
                                <span style={errorTextStyle}>{visibleErrors.pickupDate}</span>
                            )}
                        </div>
                        <div>
                            <label style={{ fontSize: '10px', color: '#A83F68', display: 'block', marginBottom: '3px', opacity: 0.8 }}>
                                Jam Pengambilan *
                            </label>
                            <div
                                onBlur={(event) => {
                                    if (
                                        !(event.relatedTarget instanceof HTMLElement) ||
                                        !event.currentTarget.contains(event.relatedTarget)
                                    ) {
                                        setShowPickupTimeOptions(false);
                                    }
                                }}
                                style={{
                                    position: 'relative',
                                    zIndex: showPickupTimeOptions ? 20 : 1,
                                }}
                            >
                                <button
                                    type="button"
                                    aria-label={pickupTime
                                        ? `Jam pengambilan: ${PICKUP_TIME_OPTIONS.find((option) => option.value === pickupTime)?.label}`
                                        : 'Pilih jam pengambilan'}
                                    aria-haspopup="listbox"
                                    aria-expanded={showPickupTimeOptions}
                                    onClick={() => setShowPickupTimeOptions((isOpen) => !isOpen)}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        width: '100%',
                                        height: '34px',
                                        border: visibleErrors.pickupTime ? '1px solid #D9385A' : '1px solid #E8A6BD',
                                        padding: '0 10px',
                                        borderRadius: '10px',
                                        fontSize: '11px',
                                        color: pickupTime ? '#A83F68' : '#A83F6880',
                                        backgroundColor: '#FFF8F0',
                                        boxSizing: 'border-box',
                                        textAlign: 'left',
                                        fontFamily: POPPINS_FONT,
                                        cursor: 'pointer',
                                    }}
                                >
                                    <span>
                                        {PICKUP_TIME_OPTIONS.find((option) => option.value === pickupTime)?.label || 'Pilih jam'}
                                    </span>
                                    <ChevronDown
                                        size={16}
                                        strokeWidth={2.5}
                                        style={{
                                            flexShrink: 0,
                                            transform: showPickupTimeOptions ? 'rotate(180deg)' : 'none',
                                        }}
                                    />
                                </button>
                                {showPickupTimeOptions && (
                                    <div
                                        role="listbox"
                                        aria-label="Pilihan jam pengambilan"
                                        style={{
                                            position: 'absolute',
                                            bottom: 'calc(100% + 6px)',
                                            left: 0,
                                            width: '100%',
                                            border: '1px solid #E8A6BD',
                                            borderRadius: '12px',
                                            backgroundColor: '#FFF8F0',
                                            boxShadow: '0 8px 20px rgba(90, 35, 57, 0.18)',
                                            boxSizing: 'border-box',
                                            overflow: 'hidden',
                                        }}
                                    >
                                        <ScrollView
                                            style={{ height: 180 }}
                                            nestedScrollEnabled
                                            showsVerticalScrollIndicator
                                            keyboardShouldPersistTaps="handled"
                                        >
                                            {PICKUP_TIME_OPTIONS.map(({ value, label }) => {
                                                const isSelected = pickupTime === value;
                                                return (
                                                    <button
                                                        key={value}
                                                        type="button"
                                                        role="option"
                                                        aria-selected={isSelected}
                                                        onClick={() => {
                                                            setHasInteracted(true);
                                                            setPickupTime(value);
                                                            setShowPickupTimeOptions(false);
                                                        }}
                                                        style={{
                                                            display: 'flex',
                                                            alignItems: 'center',
                                                            width: '100%',
                                                            minHeight: '34px',
                                                            padding: '0 12px',
                                                            border: 'none',
                                                            borderBottom: '1px solid #F0DCE2',
                                                            backgroundColor: isSelected ? '#F7E6E6' : 'transparent',
                                                            color: '#A83F68',
                                                            fontSize: '12px',
                                                            textAlign: 'left',
                                                            fontFamily: POPPINS_FONT,
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        {label}
                                                    </button>
                                                );
                                            })}
                                        </ScrollView>
                                    </div>
                                )}
                            </div>
                            {visibleErrors.pickupTime && (
                                <span style={errorTextStyle}>{visibleErrors.pickupTime}</span>
                            )}
                        </div>
                    </div>
                </div>

                {/* 5. Metode Pembayaran */}
                <div style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '20px',
                    border: visibleErrors.paymentMethod ? '1px solid #D9385A' : '1px solid #E8A6BD',
                    boxShadow: '0 2px 6px rgba(168, 63, 104, 0.03)'
                }}>
                    <h2 style={{
                        fontSize: '15px',
                        fontFamily: POPPINS_FONT,
                        fontWeight: 600,
                        color: '#A83F68',
                        margin: '0 0 10px 0'
                    }}>
                        Metode Pembayaran (Transfer Manual) *
                    </h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        {(['DANA', 'GoPay', 'SeaBank'] as const).map((method) => {
                            const isSelected = paymentMethod === method;
                            return (
                                <div
                                    key={method}
                                    onClick={() => {
                                        setHasInteracted(true);
                                        setPaymentMethod(method);
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        padding: '10px 14px',
                                        borderRadius: '12px',
                                        border: isSelected ? '1px solid #A83F68' : '1px solid #E8A6BD',
                                        backgroundColor: isSelected ? '#F7E6E6' : '#FFFFFF',
                                        cursor: 'pointer',
                                        transition: 'all 0.2s ease'
                                    }}
                                >
                                    <div style={{
                                        width: '16px',
                                        height: '16px',
                                        borderRadius: '50%',
                                        border: isSelected ? '2px solid #A83F68' : '2px solid #C4B5BC',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        boxSizing: 'border-box',
                                        flexShrink: 0
                                    }}>
                                        {isSelected && (
                                            <div style={{
                                                width: '8px',
                                                height: '8px',
                                                borderRadius: '50%',
                                                backgroundColor: '#A83F68'
                                            }} />
                                        )}
                                    </div>
                                    <span style={{ fontSize: '12px', fontWeight: 600, color: '#A83F68' }}>
                                        {method}
                                    </span>
                                </div>
                            );
                        })}
                    </div>

                    {visibleErrors.paymentMethod && (
                        <span style={errorTextStyle}>{visibleErrors.paymentMethod}</span>
                    )}

                    <div style={{ marginTop: '12px' }}>
                        <span style={{ fontSize: '11px', color: '#A83F68', display: 'block', marginBottom: '4px', opacity: 0.8 }}>
                            Nomor tujuan {paymentMethod ? `(${paymentMethod})` : ''}
                        </span>
                        <div style={{
                            border: '1px solid #E8A6BD',
                            padding: '10px 14px',
                            borderRadius: '12px',
                            backgroundColor: '#FFF8F0'
                        }}>
                            <span style={{ fontWeight: 600, color: '#A83F68', fontSize: '13px', display: 'block' }}>
                                {getPaymentDestinationNumber()}
                            </span>
                        </div>
                    </div>
                </div>

                {/* 6. Unggah Bukti Pembayaran */}
                <div style={{
                    backgroundColor: '#FFFFFF',
                    padding: '16px',
                    borderRadius: '20px',
                    border: visibleErrors.paymentProof ? '1px solid #D9385A' : '1px solid #E8A6BD',
                    boxShadow: '0 2px 6px rgba(168, 63, 104, 0.03)'
                }}>
                    <h2 style={{
                        fontSize: '15px',
                        fontFamily: POPPINS_FONT,
                        fontWeight: 600,
                        color: '#A83F68',
                        margin: '0 0 10px 0'
                    }}>
                        Unggah Bukti Pembayaran *
                    </h2>
                    <div style={{
                        border: visibleErrors.paymentProof ? '1.5px dashed #D9385A' : '1.5px dashed #A83F68',
                        padding: '16px',
                        borderRadius: '16px',
                        textAlign: 'center',
                        backgroundColor: '#FFFFFF'
                    }}>
                        <div style={{
                            width: '38px',
                            height: '38px',
                            borderRadius: '50%',
                            backgroundColor: '#F7E6E6',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 8px auto',
                            color: '#A83F68'
                        }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#A83F68" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path>
                                <polyline points="17 8 12 3 7 8"></polyline>
                                <line x1="12" y1="3" x2="12" y2="15"></line>
                            </svg>
                        </div>

                        <label style={{
                            display: 'inline-block',
                            backgroundColor: '#A83F68',
                            color: '#FFF8F0',
                            fontSize: '11px',
                            fontWeight: 600,
                            padding: '7px 20px',
                            borderRadius: '10px',
                            cursor: 'pointer',
                            boxShadow: '0 2px 6px rgba(168, 63, 104, 0.2)',
                            fontFamily: POPPINS_FONT
                        }}>
                            Pilih Gambar
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleFileChange}
                                style={{ display: 'none' }}
                            />
                        </label>

                        <div style={{
                            border: '1px dashed #E8A6BD',
                            borderRadius: '12px',
                            padding: '12px',
                            backgroundColor: '#F7E6E6',
                            marginTop: '12px',
                            minHeight: '65px',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}>
                            {previewUrl ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px' }}>
                                    <img
                                        src={previewUrl}
                                        alt="Bukti Transfer"
                                        style={{ maxHeight: '90px', maxWidth: '100%', borderRadius: '8px', objectFit: 'contain' }}
                                    />
                                    <span style={{ fontSize: '10px', color: '#A83F68', fontWeight: 600 }}>
                                        {selectedFile?.name}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={handleRemoveFile}
                                        style={{
                                            border: 'none',
                                            background: 'none',
                                            color: '#A83F68',
                                            fontSize: '10px',
                                            textDecoration: 'underline',
                                            cursor: 'pointer',
                                            fontFamily: POPPINS_FONT
                                        }}
                                    >
                                        Hapus gambar
                                    </button>
                                </div>
                            ) : (
                                <span style={{ fontSize: '11px', color: '#A83F68', opacity: 0.6 }}>
                                    Belum ada gambar terpilih
                                </span>
                            )}
                        </div>

                        <p style={{ fontSize: '10px', color: '#A83F68', margin: '8px 0 0 0', opacity: 0.8 }}>
                            Pastikan nominal dan bukti transfer terlihat jelas.
                        </p>
                    </div>

                    {visibleErrors.paymentProof && (
                        <span style={errorTextStyle}>{visibleErrors.paymentProof}</span>
                    )}
                </div>

            </div>

            {/* Bottom Sticky Footer */}
            <div style={{
                backgroundColor: '#FFF8F0',
                borderTop: '1px solid #EED7D8',
                padding: '12px 20px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                boxSizing: 'border-box',
                flexShrink: 0,
                fontFamily: POPPINS_FONT
            }}>
                <div>
                    <span style={{ fontSize: '10px', color: '#A83F68', display: 'block', opacity: 0.85 }}>
                        Total Pembayaran
                    </span>
                    <span style={{ fontSize: '18px', fontWeight: 700, color: '#A83F68', display: 'block', marginTop: '1px' }}>
                        Rp {totalPrice.toLocaleString('id-ID')}
                    </span>
                </div>

                <button
                    type="button"
                    onClick={handleSubmitOrder}
                    disabled={isSubmitting}
                    style={{
                        backgroundColor: '#A83F68',
                        color: '#FFF8F0',
                        border: 'none',
                        padding: '12px 26px',
                        borderRadius: '14px',
                        fontWeight: 600,
                        fontSize: '13px',
                        cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        opacity: isSubmitting ? 0.7 : 1,
                        boxShadow: '0 4px 12px rgba(168, 63, 104, 0.3)',
                        transition: 'transform 0.1s ease',
                        fontFamily: POPPINS_FONT
                    }}
                >
                    {isSubmitting ? 'Menyimpan Pesanan...' : 'Buat Pesanan'}
                </button>
            </div>

            {/* Validation Popup Modal */}
            {validationPopupMessage && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.45)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px',
                    zIndex: 98,
                    backdropFilter: 'blur(2px)',
                    fontFamily: POPPINS_FONT
                }}>
                    <div style={{
                        backgroundColor: '#FFF8F0',
                        borderRadius: '22px',
                        padding: '22px 20px',
                        width: '100%',
                        maxWidth: '330px',
                        textAlign: 'center',
                        boxShadow: '0 10px 28px rgba(168, 63, 104, 0.25)',
                        border: '1px solid #E8A6BD',
                        boxSizing: 'border-box'
                    }}>
                        <div style={{
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            backgroundColor: '#FDECEF',
                            border: '1.5px solid #E8A6BD',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 12px auto',
                            fontSize: '22px',
                            color: '#D9385A',
                            fontWeight: 700
                        }}>
                            !
                        </div>
                        <h3 style={{
                            fontFamily: POPPINS_FONT,
                            fontSize: '18px',
                            fontWeight: 700,
                            color: '#A83F68',
                            margin: '0 0 8px 0'
                        }}>
                            Data Belum Lengkap
                        </h3>
                        <p style={{
                            fontSize: '12px',
                            color: '#49343C',
                            lineHeight: 1.5,
                            margin: '0 0 16px 0'
                        }}>
                            {validationPopupMessage}
                        </p>
                        <button
                            type="button"
                            onClick={() => setValidationPopupMessage(null)}
                            style={{
                                width: '100%',
                                backgroundColor: '#A83F68',
                                color: '#FFF8F0',
                                border: 'none',
                                padding: '10px 16px',
                                borderRadius: '12px',
                                fontWeight: 600,
                                fontSize: '12px',
                                cursor: 'pointer',
                                fontFamily: POPPINS_FONT
                            }}
                        >
                            Oke, Lengkapi
                        </button>
                    </div>
                </div>
            )}

            {showDatePicker && (
                <div
                    onClick={() => setShowDatePicker(false)}
                    style={{
                        position: 'absolute',
                        inset: 0,
                        zIndex: 97,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px',
                        backgroundColor: 'rgba(42, 24, 31, 0.42)',
                        backdropFilter: 'blur(2px)',
                        fontFamily: POPPINS_FONT,
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-label="Pilih tanggal pengambilan"
                        onClick={(event) => event.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '340px',
                            padding: '18px',
                            border: '1px solid #E8A6BD',
                            borderRadius: '20px',
                            backgroundColor: '#FFF8F0',
                            boxShadow: '0 12px 32px rgba(90, 35, 57, 0.24)',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '14px',
                        }}>
                            <div>
                                <div style={{ color: '#A83F68', fontSize: '10px', opacity: 0.75 }}>
                                    TANGGAL PENGAMBILAN
                                </div>
                                <div style={{
                                    color: '#71324D',
                                    fontSize: '16px',
                                    fontWeight: 600,
                                    marginTop: '2px',
                                }}>
                                    {new Intl.DateTimeFormat('id-ID', {
                                        month: 'long',
                                        year: 'numeric',
                                    }).format(calendarMonth)}
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: '6px' }}>
                                <button
                                    type="button"
                                    aria-label="Bulan sebelumnya"
                                    onClick={() => setCalendarMonth(new Date(
                                        calendarMonth.getFullYear(),
                                        calendarMonth.getMonth() - 1,
                                        1
                                    ))}
                                    style={{
                                        width: '34px',
                                        height: '34px',
                                        border: '1px solid #E8A6BD',
                                        borderRadius: '10px',
                                        backgroundColor: '#FFFFFF',
                                        color: '#A83F68',
                                        fontSize: '20px',
                                        cursor: 'pointer',
                                    }}
                                >
                                    ‹
                                </button>
                                <button
                                    type="button"
                                    aria-label="Bulan berikutnya"
                                    onClick={() => setCalendarMonth(new Date(
                                        calendarMonth.getFullYear(),
                                        calendarMonth.getMonth() + 1,
                                        1
                                    ))}
                                    style={{
                                        width: '34px',
                                        height: '34px',
                                        border: '1px solid #E8A6BD',
                                        borderRadius: '10px',
                                        backgroundColor: '#FFFFFF',
                                        color: '#A83F68',
                                        fontSize: '20px',
                                        cursor: 'pointer',
                                    }}
                                >
                                    ›
                                </button>
                            </div>
                        </div>

                        <div style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
                            gap: '4px',
                            textAlign: 'center',
                        }}>
                            {['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((day) => (
                                <div key={day} style={{
                                    padding: '7px 0',
                                    color: '#A83F68',
                                    fontSize: '10px',
                                    fontWeight: 600,
                                }}>
                                    {day}
                                </div>
                            ))}
                            {calendarDays.map((date) => {
                                const dateValue = getDateValue(date);
                                const isSelected = dateValue === pickupDate;
                                const isOutsideMonth = date.getMonth() !== calendarMonth.getMonth();

                                return (
                                    <button
                                        key={dateValue}
                                        type="button"
                                        aria-label={new Intl.DateTimeFormat('id-ID', {
                                            day: 'numeric',
                                            month: 'long',
                                            year: 'numeric',
                                        }).format(date)}
                                        aria-pressed={isSelected}
                                        onClick={() => {
                                            setHasInteracted(true);
                                            setPickupDate(dateValue);
                                            setShowDatePicker(false);
                                        }}
                                        style={{
                                            width: '100%',
                                            aspectRatio: '1',
                                            minHeight: '34px',
                                            padding: 0,
                                            border: isSelected ? '1px solid #A83F68' : '1px solid transparent',
                                            borderRadius: '11px',
                                            backgroundColor: isSelected ? '#A83F68' : 'transparent',
                                            color: isSelected
                                                ? '#FFFFFF'
                                                : isOutsideMonth
                                                    ? '#C39AA9'
                                                    : '#49343C',
                                            fontSize: '12px',
                                            fontWeight: isSelected ? 600 : 400,
                                            cursor: 'pointer',
                                            fontFamily: POPPINS_FONT,
                                        }}
                                    >
                                        {date.getDate()}
                                    </button>
                                );
                            })}
                        </div>

                        <div style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            borderTop: '1px solid #F0DCE2',
                            marginTop: '12px',
                            paddingTop: '10px',
                        }}>
                            <button
                                type="button"
                                onClick={() => {
                                    setPickupDate('');
                                    setShowDatePicker(false);
                                }}
                                style={{
                                    border: 'none',
                                    padding: '6px 2px',
                                    backgroundColor: 'transparent',
                                    color: '#A83F68',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: POPPINS_FONT,
                                }}
                            >
                                Hapus tanggal
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setHasInteracted(true);
                                    setPickupDate(getDateValue(today));
                                    setShowDatePicker(false);
                                }}
                                style={{
                                    border: 'none',
                                    padding: '6px 2px',
                                    backgroundColor: 'transparent',
                                    color: '#A83F68',
                                    fontSize: '11px',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                    fontFamily: POPPINS_FONT,
                                }}
                            >
                                Hari ini
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Popup Modal */}
            {showSuccessModal && (
                <div style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundColor: 'rgba(0,0,0,0.5)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '20px',
                    zIndex: 99,
                    backdropFilter: 'blur(3px)',
                    fontFamily: POPPINS_FONT
                }}>
                    <div style={{
                        backgroundColor: '#FFF8F0',
                        borderRadius: '24px',
                        padding: '24px 20px',
                        width: '100%',
                        maxWidth: '340px',
                        textAlign: 'center',
                        boxShadow: '0 10px 30px rgba(168, 63, 104, 0.25)',
                        border: '1px solid #E8A6BD',
                        boxSizing: 'border-box'
                    }}>
                        <div style={{
                            width: '56px',
                            height: '56px',
                            borderRadius: '50%',
                            backgroundColor: '#F7E6E6',
                            border: '2px solid #E8A6BD',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 14px auto',
                            fontSize: '26px'
                        }}>
                            🌸
                        </div>
                        <h3 style={{
                            fontFamily: POPPINS_FONT,
                            fontSize: '20px',
                            fontWeight: 700,
                            color: '#A83F68',
                            margin: 0
                        }}>
                            Pesanan Berhasil!
                        </h3>
                        <p style={{
                            fontSize: '12px',
                            fontWeight: 600,
                            color: '#A83F68',
                            marginTop: '4px',
                            marginBottom: '10px'
                        }}>
                            {orderNumber}
                        </p>
                        <p style={{
                            fontSize: '12px',
                            color: '#A83F68',
                            lineHeight: 1.5,
                            margin: '0 0 18px 0',
                            opacity: 0.85
                        }}>
                            Terima kasih, <strong>{recipientName || customerName || 'Pelanggan'}</strong>. Admin kami akan segera memverifikasi bukti pembayaran Anda.
                        </p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    try {
                                        router.replace('/user/pesanan' as any);
                                    } catch {
                                        // fallback
                                    }
                                }}
                                style={{
                                    backgroundColor: '#A83F68',
                                    color: '#FFF8F0',
                                    border: 'none',
                                    padding: '11px',
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    fontFamily: POPPINS_FONT
                                }}
                            >
                                Lihat Status Pesanan
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setShowSuccessModal(false);
                                    try {
                                        router.replace('/user/Katalog' as any);
                                    } catch {
                                        // fallback
                                    }
                                }}
                                style={{
                                    backgroundColor: 'transparent',
                                    color: '#A83F68',
                                    border: '1px solid #E8A6BD',
                                    padding: '10px',
                                    borderRadius: '12px',
                                    fontWeight: 600,
                                    fontSize: '12px',
                                    cursor: 'pointer',
                                    fontFamily: POPPINS_FONT
                                }}
                            >
                                Kembali ke Beranda
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}