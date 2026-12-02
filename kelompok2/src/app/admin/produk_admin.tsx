import '@/global.css';
import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as ImagePicker from "expo-image-picker";
import { supabase } from "../../../lib/supabase";
import AdminSubNav from "../../components/AdminSubNav"; 
import { uploadProductPhoto } from '../../../lib/productStorage';

const COLORS = {
  bgApp: "#FFF8F0",
  primary: "#A83F68",
  accentPink: "#E8A6BD",
  lightPink: "#FBEAF0",
  border: "#F2E4E5",
  textDark: "#49343C",
  textMuted: "#806A72",
  white: "#FFFFFF",
  dark: "#49343C",
  muted: "#806A72",
  pink: "#E8A6BD",
  bg: "#FFF8F0",
  error: "#DC2626",
};

const VARIANTS = ["S", "M", "XL"] as const;
type SizeName = (typeof VARIANTS)[number];

interface SizeDetail {
  price: string;
  stock: string;
}

interface ProductItem {
  id: number;
  title: string;
  category: string;
  photo: string;
  description: string;
  price: number;
  stock: number;
  sizes: Record<SizeName, SizeDetail>;
}

const EMPTY_SIZES: Record<SizeName, SizeDetail> = {
  S: { price: "", stock: "" },
  M: { price: "", stock: "" },
  XL: { price: "", stock: "" },
};

const CATEGORIES = [
  "Buket Uang",
  "Buket Bunga",
  "Buket Boneka",
  "Buket Snack",
];

const DEFAULT_PHOTO =
  "https://images.unsplash.com/photo-1561181286-d3fee7d55364?w=600";

const PRODUCT_TABLE = "products";
const VARIANT_TABLE = "product_variants";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const formatRibuan = (value: string) => {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";
  const normalized = digits.replace(/^0+(?=\d)/, "");
  return normalized.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
};

const parseRibuan = (value: string) => {
  const digits = value.replace(/\./g, "").trim();
  return digits === "" ? NaN : Number(digits);
};

const rupiah = (value: number | string) => {
  const numeric =
    typeof value === "string" ? parseRibuan(value) : Number(value || 0);
  return "Rp" + (Number.isFinite(numeric) ? numeric : 0).toLocaleString("id-ID");
};

const emptyProduct = () => ({
  title: "",
  category: "",
  photo: DEFAULT_PHOTO,
  description: "",
  sizes: {
    S: { ...EMPTY_SIZES.S },
    M: { ...EMPTY_SIZES.M },
    XL: { ...EMPTY_SIZES.XL },
  },
});

export default function KelolaProdukScreen() {
  const router = useRouter();
  const modalScrollRef = useRef<ScrollView>(null);

  const [products, setProducts] = useState<ProductItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const [notifModal, setNotifModal] = useState<{
    visible: boolean;
    title: string;
    message: string;
  }>({
    visible: false,
    title: "",
    message: "",
  });
  const [deleteConfirmProduct, setDeleteConfirmProduct] =
    useState<ProductItem | null>(null);

  const showMessage = useCallback((title: string, message: string) => {
    setNotifModal({
      visible: true,
      title,
      message,
    });
  }, []);

  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [photo, setPhoto] = useState(DEFAULT_PHOTO);
  const [photoBase64, setPhotoBase64] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [sizes, setSizes] =
    useState<Record<SizeName, SizeDetail>>(EMPTY_SIZES);

  const loadProducts = useCallback(async () => {
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from(PRODUCT_TABLE)
        .select("*")
        .order("id", { ascending: false });

      if (error) throw error;

      const productRows = data ?? [];

      const ids = productRows.map((p: any) => p.id);
      let variantRows: any[] = [];

      if (ids.length > 0) {
        const { data: variants, error: variantError } = await supabase
          .from("product_variants")
          .select("product_id, size_name, price, stock")
          .in("product_id", ids);

        if (variantError) throw variantError;
        variantRows = variants ?? [];
      }

      const result: ProductItem[] = productRows.map((p: any) => {
        const productVariants = variantRows.filter(
          (v: any) => String(v.product_id) === String(p.id)
        );

        const productSizes = {
          S: { ...EMPTY_SIZES.S },
          M: { ...EMPTY_SIZES.M },
          XL: { ...EMPTY_SIZES.XL },
        };

        productVariants.forEach((v: any) => {
          const normalized = String(v.size_name).trim().toUpperCase();

          if (VARIANTS.includes(normalized as SizeName)) {
            productSizes[normalized as SizeName] = {
              price: String(v.price ?? ""),
              stock: String(v.stock ?? ""),
            };
          }
        });

        return {
          id: p.id,
          title: p.title ?? "",
          category: p.category ?? CATEGORIES[1],
          photo: p.photo || DEFAULT_PHOTO,
          description: p.description ?? "",
          price: Number(p.price ?? 0),
          stock: Number(p.stock ?? 0),
          sizes: productSizes,
        };
      });

      setProducts(result);
    } catch (error: any) {
      showMessage(
        "Gagal Memuat Produk",
        error?.message ?? "Periksa koneksi Supabase dan nama tabel."
      );
    } finally {
      setLoading(false);
    }
  }, [showMessage]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const mapInitialSizeDetail = (detail: SizeDetail): SizeDetail => {
    const numPrice = Number(detail.price || 0);
    const numStock = Number(detail.stock || 0);
    if (numPrice === 0 && numStock === 0) {
      return { price: "", stock: "" };
    }
    return {
      price: formatRibuan(detail.price),
      stock: formatRibuan(detail.stock),
    };
  };

  const openModal = (product?: ProductItem) => {
    setDropdownOpen(false);
    setFieldErrors({});
    setPhotoBase64(null);

    if (product) {
      setEditingId(product.id);
      setTitle(product.title);
      setCategory(product.category);
      setPhoto(product.photo);
      setDescription(product.description);
      setSizes({
        S: mapInitialSizeDetail(product.sizes.S),
        M: mapInitialSizeDetail(product.sizes.M),
        XL: mapInitialSizeDetail(product.sizes.XL),
      });
    } else {
      setEditingId(null);
      const empty = emptyProduct();
      setTitle(empty.title);
      setCategory(empty.category);
      setPhoto(empty.photo);
      setDescription(empty.description);
      setSizes(empty.sizes);
    }

    setModalVisible(true);
  };

  const pickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        showMessage(
          "Izin Dibutuhkan",
          "Izinkan akses galeri untuk memilih foto."
        );
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
        base64: true,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        const asset = result.assets[0];
        const estimatedBytes = asset.fileSize
          ? asset.fileSize
          : asset.base64
          ? Math.ceil((asset.base64.length * 3) / 4)
          : 0;

        if (estimatedBytes > MAX_IMAGE_BYTES) {
          showMessage(
            "Foto Terlalu Besar",
            "Ukuran foto maksimal 5 MB. Silakan pilih foto lain."
          );
          return;
        }

        setPhoto(asset.uri);
        setPhotoBase64(asset.base64 ?? null);
      }
    } catch (error: any) {
      showMessage(
        "Gagal Memilih Foto",
        error?.message ?? "Terjadi kesalahan saat memilih foto."
      );
    }
  };

  const activeVariant = VARIANTS.find(
    (s) => sizes[s].price.trim() !== "" || sizes[s].stock.trim() !== ""
  );

  const isVariantDisabled = (sizeName: SizeName) => {
    const isCurrentEmpty =
      sizes[sizeName].price.trim() === "" &&
      sizes[sizeName].stock.trim() === "";
    return Boolean(
      activeVariant && activeVariant !== sizeName && isCurrentEmpty
    );
  };

  const updateSize = (
    sizeName: SizeName,
    field: keyof SizeDetail,
    value: string
  ) => {
    if (isVariantDisabled(sizeName)) return;

    const formattedValue = formatRibuan(value);

    setSizes((previous) => ({
      ...previous,
      [sizeName]: {
        ...previous[sizeName],
        [field]: formattedValue,
      },
    }));

    setFieldErrors((prev) => {
      const next = { ...prev };
      delete next[`${sizeName}_${field}`];

      if (next.variantsGeneral) {
        delete next.variantsGeneral;
        for (const v of VARIANTS) {
          if (v !== sizeName) {
            delete next[`${v}_price`];
            delete next[`${v}_stock`];
          }
        }
        const otherField = field === "price" ? "stock" : "price";
        if (!sizes[sizeName][otherField].trim()) {
          next[`${sizeName}_${otherField}`] =
            otherField === "price"
              ? `Harga ukuran ${sizeName} wajib diisi.`
              : `Stok ukuran ${sizeName} wajib diisi.`;
        }
      }

      return next;
    });
  };

  const validateForm = (): {
    isValid: boolean;
    errors: Record<string, string>;
    messages: string[];
  } => {
    const errors: Record<string, string> = {};
    const messages: string[] = [];

    const trimmedTitle = title.trim();
    const normalizedTitle = trimmedTitle.replace(/\s+/g, " ").toLowerCase();

    // 1. Validasi Nama Buket
    if (!trimmedTitle) {
      errors.title = "Nama buket wajib diisi.";
      messages.push("Nama buket wajib diisi.");
    } else if (trimmedTitle.length < 3) {
      errors.title = "Nama buket minimal 3 karakter.";
      messages.push("Nama buket minimal 3 karakter.");
    } else if (trimmedTitle.length > 100) {
      errors.title = "Nama buket maksimal 100 karakter.";
      messages.push("Nama buket maksimal 100 karakter.");
    } else if (!/[a-zA-Z\u00C0-\u024F]/.test(trimmedTitle)) {
      errors.title = "Nama buket harus mengandung huruf.";
      messages.push("Nama buket harus mengandung huruf.");
    } else {
      const isDuplicate = products.some(
        (item) =>
          item.id !== editingId &&
          item.title.trim().replace(/\s+/g, " ").toLowerCase() ===
            normalizedTitle
      );
      if (isDuplicate) {
        errors.title = "Nama buket sudah digunakan.";
        messages.push("Nama buket sudah digunakan. Gunakan nama lain.");
      }
    }

    // 2. Validasi Kategori
    if (!category || !CATEGORIES.includes(category)) {
      errors.category = "Kategori buket wajib dipilih.";
      messages.push("Kategori buket wajib dipilih.");
    }

    // 3. Validasi Deskripsi (Opsional, batas maksimal 500 karakter)
    if (description.trim().length > 500) {
      errors.description = "Deskripsi maksimal 500 karakter.";
      messages.push("Deskripsi maksimal 500 karakter.");
    }

    // 4. Validasi Varian (S, M, XL)
    const filledVariants = VARIANTS.filter(
      (s) => sizes[s].price.trim() !== "" || sizes[s].stock.trim() !== ""
    );

    if (filledVariants.length === 0) {
      errors.variantsGeneral =
        "Isi harga dan stok minimal satu ukuran buket (S, M, atau XL).";
      for (const s of VARIANTS) {
        errors[`${s}_price`] = "Wajib diisi minimal 1 ukuran";
        errors[`${s}_stock`] = "Wajib diisi minimal 1 ukuran";
      }
      messages.push(
        "Isi harga dan stok minimal satu ukuran buket (S, M, atau XL)."
      );
    } else {
      for (const s of filledVariants) {
        const priceVal = sizes[s].price.trim();
        const stockVal = sizes[s].stock.trim();
        const rawPrice = priceVal.replace(/\./g, "");
        const rawStock = stockVal.replace(/\./g, "");

        // Validasi Harga pada ukuran s
        if (rawPrice === "") {
          errors[`${s}_price`] = `Harga ukuran ${s} wajib diisi.`;
          messages.push(`Harga ukuran ${s} wajib diisi.`);
        } else if (!/^\d+$/.test(rawPrice)) {
          errors[`${s}_price`] = `Harga ukuran ${s} harus berupa angka bulat.`;
          messages.push(`Harga ukuran ${s} harus berupa angka bulat.`);
        } else if (Number(rawPrice) <= 0) {
          errors[`${s}_price`] = `Harga ukuran ${s} harus lebih dari Rp0.`;
          messages.push(`Harga ukuran ${s} harus lebih dari Rp0.`);
        } else if (Number(rawPrice) > 1000000000) {
          errors[`${s}_price`] = `Harga ukuran ${s} maksimal Rp1.000.000.000.`;
          messages.push(`Harga ukuran ${s} maksimal Rp1.000.000.000.`);
        }

        // Validasi Stok pada ukuran s
        if (rawStock === "") {
          errors[`${s}_stock`] = `Stok ukuran ${s} wajib diisi.`;
          messages.push(`Stok ukuran ${s} wajib diisi.`);
        } else if (!/^\d+$/.test(rawStock)) {
          errors[`${s}_stock`] = `Stok ukuran ${s} harus berupa angka bulat.`;
          messages.push(`Stok ukuran ${s} harus berupa angka bulat.`);
        } else if (Number(rawStock) < 0) {
          errors[`${s}_stock`] = `Stok ukuran ${s} tidak boleh negatif.`;
          messages.push(`Stok ukuran ${s} tidak boleh negatif.`);
        } else if (Number(rawStock) > 100000) {
          errors[`${s}_stock`] = `Stok ukuran ${s} maksimal 100.000.`;
          messages.push(`Stok ukuran ${s} maksimal 100.000.`);
        }
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors,
      messages,
    };
  };

  const saveProduct = async () => {
    const { isValid, errors, messages } = validateForm();
    setFieldErrors(errors);

    if (!isValid) {
      modalScrollRef.current?.scrollTo({ y: 0, animated: true });
      const formattedMessage =
        messages.length === 1
          ? messages[0]
          : "Periksa kembali kolom bertanda merah:\n• " + messages.join("\n• ");
      showMessage("Peringatan", formattedMessage);
      return;
    }

    const validVariants = VARIANTS.filter(
      (s) => sizes[s].price.trim() !== "" && sizes[s].stock.trim() !== ""
    );

    const totalStock = validVariants.reduce(
      (sum, s) => sum + (parseRibuan(sizes[s].stock) || 0),
      0
    );

    const prices = validVariants.map((s) => parseRibuan(sizes[s].price));
    const basePrice = Math.min(...prices);

    setSaving(true);

    try {
      let photoUrl = photo;

      if (photoBase64) {
        photoUrl = await uploadProductPhoto(photoBase64);
      }

      const productPayload = {
        title: title.trim().replace(/\s+/g, " "),
        category,
        photo: photoUrl,
        description: description.trim(),
        price: basePrice,
        stock: totalStock,
      };

      let productId = editingId;

      if (editingId !== null) {
        const { data, error } = await supabase
          .from(PRODUCT_TABLE)
          .update(productPayload)
          .eq("id", editingId)
          .select("id")
          .single();

        if (error) throw error;
        productId = data.id;
      } else {
        const { data, error } = await supabase
          .from(PRODUCT_TABLE)
          .insert(productPayload)
          .select("id")
          .single();

        if (error) throw error;
        productId = data.id;
      }

      if (productId === null) {
        throw new Error("ID produk tidak ditemukan setelah disimpan.");
      }

      const { error: deleteVariantError } = await supabase
        .from(VARIANT_TABLE)
        .delete()
        .eq("product_id", productId);

      if (deleteVariantError) throw deleteVariantError;

      const variantPayload = validVariants.map((s) => ({
        product_id: productId,
        size_name: s,
        price: parseRibuan(sizes[s].price),
        stock: parseRibuan(sizes[s].stock),
      }));

      const { error: insertVariantError } = await supabase
        .from(VARIANT_TABLE)
        .insert(variantPayload);

      if (insertVariantError) {
        throw new Error(
          "Produk utama tersimpan, tetapi varian gagal disimpan: " +
            insertVariantError.message
        );
      }

      setFieldErrors({});
      setModalVisible(false);
      await loadProducts();

      showMessage(
        "Berhasil",
        editingId !== null
          ? "Produk berhasil diperbarui."
          : "Produk baru berhasil ditambahkan."
      );
    } catch (error: any) {
      console.error("Gagal menyimpan produk:", error);

      showMessage(
        "Gagal Menyimpan",
        error?.message ?? "Terjadi kesalahan saat menyimpan produk."
      );
    } finally {
      setSaving(false);
    }
  };

  const performDeleteProduct = async (product: ProductItem) => {
    try {
      setLoading(true);

      const { error: variantError } = await supabase
        .from(VARIANT_TABLE)
        .delete()
        .eq("product_id", product.id);

      if (variantError) throw variantError;

      const { data, error } = await supabase
        .from(PRODUCT_TABLE)
        .delete()
        .eq("id", product.id)
        .select("id");

      if (error) throw error;

      if (!data || data.length === 0) {
        throw new Error(
          "Produk tidak terhapus. Periksa policy DELETE pada tabel products."
        );
      }

      await loadProducts();
      showMessage("Berhasil", `Produk "${product.title}" berhasil dihapus.`);
    } catch (error: any) {
      console.error("Gagal menghapus produk:", error);

      showMessage(
        "Gagal Menghapus",
        error?.message ??
          "Produk tidak bisa dihapus. Periksa izin database."
      );
    } finally {
      setLoading(false);
    }
  };

  const deleteProduct = (product: ProductItem) => {
    setDeleteConfirmProduct(product);
  };

  const renderSizeForm = (sizeName: SizeName) => {
    const priceErrorMsg = fieldErrors[`${sizeName}_price`];
    const stockErrorMsg = fieldErrors[`${sizeName}_stock`];
    const isAllVariantsEmpty = Boolean(fieldErrors.variantsGeneral);
    const isDisabled = isVariantDisabled(sizeName);

    return (
      <View
        style={[styles.sizeBox, isDisabled && styles.sizeBoxDisabled]}
        key={sizeName}
      >
        <View style={styles.sizeHeaderRow}>
          <Text style={styles.sizeHeading}>Ukuran {sizeName}</Text>
          {isDisabled ? (
            <Text style={styles.lockedHint}>
              Kosongkan ukuran {activeVariant} untuk mengisi
            </Text>
          ) : null}
        </View>

        <View style={styles.inputRow}>
          <View style={styles.flex}>
            <Text style={styles.smallLabel}>Harga (Rp)</Text>
            <TextInput
              style={[
                styles.smallInput,
                !!priceErrorMsg && styles.inputError,
                isDisabled && styles.smallInputDisabled,
              ]}
              value={sizes[sizeName].price}
              onChangeText={(v) => updateSize(sizeName, "price", v)}
              onFocus={(e: any) => {
                if (isDisabled) {
                  e?.target?.blur?.();
                  e?.currentTarget?.blur?.();
                }
              }}
              keyboardType="numeric"
              placeholder="Contoh: 120.000"
              placeholderTextColor={COLORS.muted}
            />
            {!isAllVariantsEmpty && priceErrorMsg ? (
              <Text style={styles.inlineErrorText}>{priceErrorMsg}</Text>
            ) : null}
          </View>

          <View style={styles.flex}>
            <Text style={styles.smallLabel}>Stok</Text>
            <TextInput
              style={[
                styles.smallInput,
                !!stockErrorMsg && styles.inputError,
                isDisabled && styles.smallInputDisabled,
              ]}
              value={sizes[sizeName].stock}
              onChangeText={(v) => updateSize(sizeName, "stock", v)}
              onFocus={(e: any) => {
                if (isDisabled) {
                  e?.target?.blur?.();
                  e?.currentTarget?.blur?.();
                }
              }}
              keyboardType="numeric"
              placeholder="0"
              placeholderTextColor={COLORS.muted}
            />
            {!isAllVariantsEmpty && stockErrorMsg ? (
              <Text style={styles.inlineErrorText}>{stockErrorMsg}</Text>
            ) : null}
          </View>
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.headerContainer}>
        <View style={styles.brandAndAccount}>
          <Text style={styles.appTitle}>ra_scrafts.id Admin</Text>
          <TouchableOpacity
            style={styles.adminProfile}
            onPress={() => router.push("/admin/profil_admin" as any)}
          >
            <Ionicons name="person-outline" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
        <View style={styles.headerDivider} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.pageIntro}>
          <Text style={styles.pageTitle}>Kelola Toko</Text>
          <Text style={styles.pageSubtitle}>Kelola Produk & Pesanan</Text>
        </View>

        {/* PANGGILAN ADMIN SUB-NAV */}
        <AdminSubNav />

        <View style={styles.workspace}>
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => openModal()}
          >
            <Ionicons name="add-circle-outline" size={20} color={COLORS.white} />
            <Text style={styles.addButtonText}>Tambah Buket Baru</Text>
          </TouchableOpacity>

          <View style={styles.sectionHeading}>
            <Text style={styles.sectionTitle}>Koleksi Buket</Text>
            <Text style={styles.sectionContext}>{products.length} produk</Text>
          </View>

          {loading ? (
            <ActivityIndicator
              size="large"
              color={COLORS.primary}
              style={{ marginTop: 30 }}
            />
          ) : products.length === 0 ? (
            <Text style={styles.emptyText}>Belum ada produk di database.</Text>
          ) : (
            products.map((item) => (
              <View key={String(item.id)} style={styles.productCard}>
                <Image
                  source={{ uri: item.photo || DEFAULT_PHOTO }}
                  style={styles.productImage}
                />

                <View style={styles.productInfo}>
                  <Text style={styles.category}>{item.category}</Text>
                  <Text style={styles.productTitle}>{item.title}</Text>
                  <Text style={styles.priceText}>
                    Mulai {rupiah(item.price)}
                  </Text>

                  {VARIANTS.map((s) => (
                    <Text style={styles.stockText} key={s}>
                      {s}: {rupiah(item.sizes[s].price)} · Stok{" "}
                      {formatRibuan(item.sizes[s].stock) || "0"}
                    </Text>
                  ))}

                  <View style={styles.actions}>
                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => openModal(item)}
                    >
                      <Ionicons
                        name="create-outline"
                        size={20}
                        color={COLORS.primary}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.iconButton}
                      onPress={() => deleteProduct(item)}
                    >
                      <Ionicons
                        name="trash-outline"
                        size={20}
                        color={COLORS.primary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => {
          if (!saving) {
            setModalVisible(false);
          }
        }}
      >
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <View style={styles.flex}>
                <Text style={styles.modalTitle}>
                  {editingId !== null ? "Edit Buket" : "Tambah Buket"}
                </Text>
                <Text style={styles.subtitle}>
                  Isi detail produk dan varian.
                </Text>
              </View>

              <TouchableOpacity
                disabled={saving}
                onPress={() => setModalVisible(false)}
              >
                <Ionicons name="close" size={25} color={COLORS.primary} />
              </TouchableOpacity>
            </View>

            <ScrollView
              ref={modalScrollRef}
              keyboardShouldPersistTaps="handled"
            >
              <Text style={styles.label}>Foto Buket</Text>
              <TouchableOpacity
                style={styles.photoPicker}
                onPress={pickImage}
                disabled={saving}
              >
                <Image source={{ uri: photo }} style={styles.preview} />
                <View style={styles.flex}>
                  <Text style={styles.pinkText}>Pilih Foto dari Galeri</Text>
                  <Text style={styles.subtitle}>
                    Tekan untuk memilih foto.
                  </Text>
                </View>
              </TouchableOpacity>

              <Text style={styles.label}>
                Nama Buket<Text style={styles.requiredStar}> *</Text>
              </Text>
              <TextInput
                style={[
                  styles.input,
                  !!fieldErrors.title && styles.inputError,
                ]}
                value={title}
                onChangeText={(text) => {
                  setTitle(text);
                  if (fieldErrors.title) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.title;
                      return next;
                    });
                  }
                }}
                placeholder="Contoh: Pink Romance"
                placeholderTextColor={COLORS.muted}
              />
              {fieldErrors.title ? (
                <Text style={styles.inlineErrorText}>{fieldErrors.title}</Text>
              ) : null}

              <Text style={styles.label}>
                Kategori<Text style={styles.requiredStar}> *</Text>
              </Text>
              <TouchableOpacity
                style={[
                  styles.input,
                  dropdownOpen && styles.inputDropdownOpen,
                  !!fieldErrors.category && styles.inputError,
                ]}
                onPress={() => setDropdownOpen(!dropdownOpen)}
              >
                <Text
                  style={[
                    styles.inputText,
                    !category && { color: COLORS.muted },
                    !!category && styles.inputTextSelected,
                  ]}
                >
                  {category || "Pilih kategori buket"}
                </Text>
                <Ionicons
                  name={dropdownOpen ? "chevron-up" : "chevron-down"}
                  size={18}
                  color={COLORS.primary}
                />
              </TouchableOpacity>
              {fieldErrors.category ? (
                <Text style={styles.inlineErrorText}>
                  {fieldErrors.category}
                </Text>
              ) : null}

              {dropdownOpen && (
                <View style={styles.dropdownMenu}>
                  {CATEGORIES.map((c, index) => {
                    const isSelected = c === category;
                    const isLast = index === CATEGORIES.length - 1;
                    return (
                      <TouchableOpacity
                        key={c}
                        style={[
                          styles.dropdownItem,
                          isSelected && styles.dropdownItemActive,
                          isLast && { borderBottomWidth: 0 },
                        ]}
                        onPress={() => {
                          setCategory(c);
                          setDropdownOpen(false);
                          if (fieldErrors.category) {
                            setFieldErrors((prev) => {
                              const next = { ...prev };
                              delete next.category;
                              return next;
                            });
                          }
                        }}
                      >
                        <Text
                          style={[
                            styles.inputText,
                            isSelected && styles.dropdownItemTextActive,
                          ]}
                        >
                          {c}
                        </Text>
                        {isSelected ? (
                          <Ionicons
                            name="checkmark"
                            size={16}
                            color={COLORS.primary}
                          />
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                </View>
              )}

              <Text style={styles.label}>Deskripsi</Text>
              <TextInput
                style={[
                  styles.input,
                  styles.descriptionInput,
                  !!fieldErrors.description && styles.inputError,
                ]}
                value={description}
                onChangeText={(text) => {
                  setDescription(text);
                  if (fieldErrors.description) {
                    setFieldErrors((prev) => {
                      const next = { ...prev };
                      delete next.description;
                      return next;
                    });
                  }
                }}
                placeholder="Deskripsi buket (opsional)"
                multiline
                placeholderTextColor={COLORS.muted}
              />
              {fieldErrors.description ? (
                <Text style={styles.inlineErrorText}>
                  {fieldErrors.description}
                </Text>
              ) : null}

              <Text style={[styles.sectionTitle, { marginTop: 14 }]}>
                Harga & Stok Varian<Text style={styles.requiredStar}> *</Text>
              </Text>
              {fieldErrors.variantsGeneral ? (
                <Text style={styles.inlineErrorText}>
                  {fieldErrors.variantsGeneral}
                </Text>
              ) : null}
              {VARIANTS.map(renderSizeForm)}

              <TouchableOpacity
                style={[styles.saveButton, saving && { opacity: 0.6 }]}
                onPress={saveProduct}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color={COLORS.white} />
                ) : (
                  <Text style={styles.saveButtonText}>
                    {editingId !== null ? "Simpan Perubahan" : "Simpan Buket"}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Modal Notifikasi Validasi & Status di Dalam Aplikasi */}
      <Modal
        visible={notifModal.visible}
        transparent
        animationType="fade"
        onRequestClose={() =>
          setNotifModal((prev) => ({ ...prev, visible: false }))
        }
      >
        <View style={styles.notifOverlay}>
          <View style={styles.notifCard}>
            <Text style={styles.notifTitle}>{notifModal.title}</Text>
            <Text style={styles.notifMessage}>{notifModal.message}</Text>
            <TouchableOpacity
              style={styles.notifSingleBtn}
              onPress={() =>
                setNotifModal((prev) => ({ ...prev, visible: false }))
              }
            >
              <Text style={styles.notifPrimaryText}>OK</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Modal Konfirmasi Hapus di Dalam Aplikasi */}
      <Modal
        visible={deleteConfirmProduct !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteConfirmProduct(null)}
      >
        <View style={styles.notifOverlay}>
          <View style={styles.notifCard}>
            <Text style={styles.notifTitle}>Hapus Produk</Text>
            <Text style={styles.notifMessage}>
              Yakin ingin menghapus "{deleteConfirmProduct?.title}"?
            </Text>
            <View style={styles.notifButtonRow}>
              <TouchableOpacity
                style={styles.notifSecondaryBtn}
                onPress={() => setDeleteConfirmProduct(null)}
              >
                <Text style={styles.notifSecondaryText}>Batal</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.notifPrimaryBtn}
                onPress={() => {
                  const target = deleteConfirmProduct;
                  setDeleteConfirmProduct(null);
                  if (target) {
                    void performDeleteProduct(target);
                  }
                }}
              >
                <Text style={styles.notifPrimaryText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.bgApp },
  headerContainer: { width: "100%", backgroundColor: COLORS.bgApp },
  brandAndAccount: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    height: 72,
  },
  appTitle: {
    fontFamily: "Playfair Display",
    fontWeight: "700",
    fontSize: 26,
    color: COLORS.primary,
  },
  adminProfile: {
    width: 40,
    height: 40,
    backgroundColor: COLORS.white,
    borderRadius: 100,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#7E3E55",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.13,
    shadowRadius: 10,
    elevation: 3,
  },
  headerDivider: { width: "100%", height: 1, backgroundColor: COLORS.border },
  scrollContent: { paddingBottom: 35 },
  pageIntro: { paddingHorizontal: 20, paddingVertical: 12, gap: 4 },
  pageTitle: {
    fontFamily: "Playfair Display",
    fontWeight: "700",
    fontSize: 28,
    color: COLORS.primary,
  },
  pageSubtitle: {
    fontFamily: "Poppins",
    fontWeight: "400",
    fontSize: 12,
    color: COLORS.textMuted,
  },
  subtitle: {
    fontFamily: "Poppins",
    fontWeight: "400",
    fontSize: 12,
    color: COLORS.textMuted,
  },
  workspace: { paddingHorizontal: 20, paddingTop: 18, gap: 14 },
  sectionHeading: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  sectionTitle: {
    fontFamily: "Playfair Display",
    fontWeight: "600",
    fontSize: 20,
    color: COLORS.primary,
  },
  sectionContext: {
    fontFamily: "Poppins",
    fontWeight: "400",
    fontSize: 12,
    color: COLORS.textMuted,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 13,
    padding: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    marginTop: 4,
  },
  addButtonText: { color: COLORS.white, fontWeight: "700" },
  emptyText: { color: COLORS.muted, textAlign: "center", marginTop: 30 },
  productCard: {
    flexDirection: "row",
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 16,
    marginBottom: 4,
    gap: 12,
  },
  productImage: { width: 100, height: 125, borderRadius: 12 },
  productInfo: { flex: 1, gap: 4 },
  category: { fontSize: 11, color: COLORS.muted },
  productTitle: { fontSize: 17, fontWeight: "700", color: COLORS.primary },
  priceText: { fontSize: 12, fontWeight: "700", color: COLORS.dark },
  stockText: { fontSize: 10, color: COLORS.dark },
  actions: { flexDirection: "row", gap: 8, marginTop: 6 },
  iconButton: {
    backgroundColor: COLORS.lightPink,
    width: 36,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modal: {
    maxHeight: "90%",
    backgroundColor: COLORS.bg,
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
    padding: 20,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  modalTitle: { fontSize: 23, fontWeight: "700", color: COLORS.primary },
  label: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
    marginTop: 12,
    marginBottom: 7,
  },
  requiredStar: {
    color: COLORS.error,
    fontWeight: "700",
  },
  photoPicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: COLORS.white,
    borderRadius: 12,
    padding: 10,
  },
  preview: { width: 75, height: 75, borderRadius: 10 },
  pinkText: { color: COLORS.primary, fontWeight: "700", fontSize: 13 },
  input: {
    minHeight: 46,
    outlineWidth: 0,
    backgroundColor: COLORS.white,
    borderColor: COLORS.border,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: COLORS.dark,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  inputDropdownOpen: {
    borderColor: COLORS.primary,
  },
  inputError: {
    borderColor: COLORS.error,
    borderWidth: 1.5,
  },
  inlineErrorText: {
    color: COLORS.error,
    fontSize: 11,
    marginTop: 4,
  },
  inputText: { color: COLORS.dark, fontSize: 13 },
  inputTextSelected: {
    fontWeight: "600",
    color: COLORS.primary,
  },
  descriptionInput: { minHeight: 75, textAlignVertical: "top" },
  dropdownMenu: {
    marginTop: 6,
    backgroundColor: COLORS.white,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    overflow: "hidden",
  },
  dropdownItem: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: COLORS.white,
    paddingHorizontal: 13,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: COLORS.border,
  },
  dropdownItemActive: {
    backgroundColor: COLORS.lightPink,
  },
  dropdownItemTextActive: {
    fontWeight: "700",
    color: COLORS.primary,
  },
  sizeBox: {
    backgroundColor: COLORS.white,
    padding: 12,
    borderRadius: 12,
    marginTop: 10,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  sizeBoxDisabled: {
    backgroundColor: "#F6F0EC",
    opacity: 0.65,
  },
  sizeHeaderRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  sizeHeading: {
    fontSize: 13,
    fontWeight: "700",
    color: COLORS.primary,
  },
  lockedHint: {
    fontSize: 10,
    color: COLORS.textMuted,
  },
  inputRow: { flexDirection: "row", gap: 10 },
  flex: { flex: 1 },
  smallLabel: { fontSize: 11, color: COLORS.dark, marginBottom: 5 },
  smallInput: {
    height: 43,
    outlineWidth: 0,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 9,
    color: COLORS.dark,
    fontSize: 12,
  },
  smallInputDisabled: {
    backgroundColor: "#EFE8E3",
    color: COLORS.muted,
  },
  saveButton: {
    backgroundColor: COLORS.primary,
    minHeight: 48,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    marginBottom: 20,
  },
  saveButtonText: { color: COLORS.white, fontWeight: "700", fontSize: 14 },
  notifOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.45)",
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
  },
  notifCard: {
    width: "100%",
    maxWidth: 320,
    backgroundColor: COLORS.bgApp,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: COLORS.accentPink,
    alignItems: "center",
  },
  notifTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: COLORS.primary,
    marginBottom: 6,
    textAlign: "center",
  },
  notifMessage: {
    fontSize: 12,
    color: COLORS.primary,
    textAlign: "center",
    lineHeight: 18,
    marginBottom: 18,
  },
  notifButtonRow: {
    flexDirection: "row",
    gap: 10,
    width: "100%",
  },
  notifPrimaryBtn: {
    flex: 1,
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  notifSecondaryBtn: {
    flex: 1,
    backgroundColor: "transparent",
    borderWidth: 1,
    borderColor: COLORS.accentPink,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  notifSingleBtn: {
    width: "100%",
    backgroundColor: COLORS.primary,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
  },
  notifPrimaryText: {
    color: COLORS.bgApp,
    fontSize: 12,
    fontWeight: "600",
  },
  notifSecondaryText: {
    color: COLORS.primary,
    fontSize: 12,
    fontWeight: "600",
  },
});