import React, { useEffect, useState, useCallback } from 'react';
import {
  SafeAreaView, View, Text, TextInput, TouchableOpacity, ScrollView, useWindowDimensions,
  ActivityIndicator, Alert, StatusBar, RefreshControl, StyleSheet, KeyboardAvoidingView, Platform, Image
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import * as Notifications from 'expo-notifications';

const SUPABASE_URL = 'https://mfdiicegsgbcbvyeuxgi.supabase.co';
const SUPABASE_KEY = 'sb_publishable_I_ypFDUGPQdtct0U5FMhAQ_02rIepBx';
const SESSION_KEY = 'nearkart_admin_session_v1';
const readAdminSession = async () => {
  const secureValue = await SecureStore.getItemAsync(SESSION_KEY);
  if (secureValue) return secureValue;
  const legacyValue = await AsyncStorage.getItem(SESSION_KEY);
  if (legacyValue) {
    await SecureStore.setItemAsync(SESSION_KEY, legacyValue);
    await AsyncStorage.removeItem(SESSION_KEY);
    return legacyValue;
  }
  return null;
};
const writeAdminSession = async (value) => {
  await SecureStore.setItemAsync(SESSION_KEY, value);
  await AsyncStorage.removeItem(SESSION_KEY);
};
const clearAdminSession = async () => {
  await SecureStore.deleteItemAsync(SESSION_KEY);
  await AsyncStorage.removeItem(SESSION_KEY);
};
const IMAGE_URL = 'https://gaizxgufrqmmqptcycnm.supabase.co';
const IMAGE_KEY = 'sb_publishable_Ut-JmbeEfQ84Z8zoj8johg_gsKDlzQt';
const PRODUCT_CATEGORIES = [
  'Grocery','Fashion','Electronics','Home','Beauty','CHICKEN-FISH','Food','Sabzi-Phal','Dudh-Dairy',
  'Dry Fruits','Atta, Rice & Dal','Oil & Ghee','Masala','Snacks','Beverages','Dairy','Sabzi','Phal',
  'Personal Care','Home Care','Mobile & Accessories','Other'
];
function categoryIconForName(value) {
  const n = String(value || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
  const has = (...words) => words.some((w) => n.includes(w));
  if (has('grocery','groceries','kirana','supermarket')) return 'basket-outline';
  if (has('beverage','drink','juice','tea','coffee','water','cafe')) return 'cafe-outline';
  if (has('dairy','milk','dudh','curd','paneer')) return 'water-outline';
  if (has('sabzi','vegetable','veg ','leaf','plant','garden')) return 'leaf-outline';
  if (has('fruit','phal')) return 'nutrition-outline';
  if (has('fish','chicken','meat','seafood','egg')) return 'fish-outline';
  if (has('bakery','cake','pizza','bread')) return 'pizza-outline';
  if (has('medical','medicine','pharmacy','health')) return 'medkit-outline';
  if (has('home','house','furniture','decor','kitchen')) return 'home-outline';
  if (has('beauty','cosmetic','makeup','skin','salon')) return 'color-palette-outline';
  if (has('fashion','clothing','apparel','shirt','shoe','garment')) return 'shirt-outline';
  if (has('book','stationery','school','pen','office')) return 'book-outline';
  if (has('electronic','mobile','phone','computer','laptop','gadget')) return 'phone-portrait-outline';
  if (has('hardware','tool','repair','construction')) return 'hammer-outline';
  if (has('pooja','worship','prayer','religious')) return 'flame-outline';
  if (has('toy','baby','kids','game')) return 'balloon-outline';
  if (has('jewel','jewellery','jewelry','gold','silver')) return 'diamond-outline';
  if (has('pet','animal','dog','cat','vet')) return 'paw-outline';
  if (has('auto','bike','vehicle','car','motor')) return 'bicycle-outline';
  return 'apps-outline';
}
const CATEGORY_ICON_OPTIONS = [
  'basket-outline','cafe-outline','water-outline','leaf-outline','nutrition-outline',
  'fish-outline','pizza-outline','medkit-outline','home-outline','color-palette-outline',
  'shirt-outline','book-outline','phone-portrait-outline','hammer-outline','flame-outline',
  'balloon-outline','diamond-outline','paw-outline','bicycle-outline','car-outline',
  'briefcase-outline','build-outline','fast-food-outline','restaurant-outline','gift-outline',
  'flower-outline','football-outline','camera-outline','headset-outline','watch-outline',
  'school-outline','cut-outline','bed-outline','cart-outline','apps-outline'
];
function categoryIconEmoji(icon) {
  const map = {
    'basket-outline': '🧺', 'cafe-outline': '🥤', 'water-outline': '🥛',
    'leaf-outline': '🥬', 'nutrition-outline': '🍎', 'fish-outline': '🐟',
    'pizza-outline': '🍞', 'medkit-outline': '💊', 'home-outline': '🏠',
    'color-palette-outline': '💄', 'shirt-outline': '👕', 'book-outline': '📚',
    'phone-portrait-outline': '📱', 'hammer-outline': '🛠️', 'flame-outline': '🪔',
    'balloon-outline': '🧸', 'diamond-outline': '💎', 'paw-outline': '🐾',
    'bicycle-outline': '🚲', 'car-outline': '🚗', 'apps-outline': '▦',
    'briefcase-outline': '💼', 'build-outline': '🔧', 'fast-food-outline': '🍔',
    'restaurant-outline': '🍽️', 'gift-outline': '🎁', 'flower-outline': '🌸',
    'football-outline': '⚽', 'camera-outline': '📷', 'headset-outline': '🎧',
    'watch-outline': '⌚', 'school-outline': '🎓', 'cut-outline': '✂️',
    'bed-outline': '🛏️', 'cart-outline': '🛒',
  };
  return map[icon] || '▦';
}

function detectProductCategory(value) {
  const n = String(value || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const has = (...words) => words.some((w) => n.split(' ').includes(w) || n.includes(w));
  if (has('kaju','cashew','badam','almond','kishmish','raisin','pista','pistachio','akhrot','walnut','anjeer','fig','khajur','dates','dry fruits','dryfruit','dried fruit')) return 'Dry Fruits';
  if (has('atta','maida','besan','sooji','suji','flour','rice','chawal','basmati','dal','daal','lentil','pulses')) return 'Atta, Rice & Dal';
  if (has('oil','tel','ghee')) return 'Oil & Ghee';
  if (has('masala','spice','haldi','turmeric','mirch','chilli','jeera','cumin','dhania','coriander')) return 'Masala';
  if (has('biscuit','chips','namkeen','snack','noodles','maggi','chocolate','cookie','wafer')) return 'Snacks';
  if (has('juice','water','cola','drink','beverage','tea','coffee','soft drink')) return 'Beverages';
  if (has('milk','dahi','curd','paneer','cheese','butter','cream','yogurt')) return 'Dairy';
  if (has('tomato','potato','onion','piyaj','aloo','tamatar','vegetable','sabzi')) return 'Sabzi';
  if (has('apple','banana','kela','mango','aam','orange','fruit','grapes','angoor')) return 'Phal';
  if (has('chicken','fish','machhli','mutton','prawn','prawns','egg','eggs')) return 'CHICKEN-FISH';
  if (has('shampoo','soap','toothpaste','toothbrush','facewash','lotion','perfume')) return 'Personal Care';
  if (has('detergent','cleaner','phenyl','dishwash')) return 'Home Care';
  if (has('mobile','phone','charger','earphone','headphone','cover','cable')) return 'Mobile & Accessories';
  return null;
}


async function request(path, method = 'GET', body, token) {
  let response;
  try {
    response = await fetch(SUPABASE_URL + path, {
      method,
      headers: {
        apikey: SUPABASE_KEY,
        'Content-Type': 'application/json',
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
    });
  } catch (e) {
    throw new Error('Internet connection check karo aur dobara try karo.');
  }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || data.msg || data.error_description || data.error || 'Request failed (' + response.status + ')');
    error.status = response.status;
    throw error;
  }
  return data;
}

const money = (value) => '₹' + Number(value || 0).toLocaleString('en-IN');
const dateText = (value) => {
  if (!value) return '—';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? String(value) : d.toLocaleString('en-IN');
};

export default function App() {
  const { width: windowWidth } = useWindowDimensions();
  const compactLayout = windowWidth < 380;
  const cardResponsiveStyle = { padding: compactLayout ? 13 : windowWidth >= 600 ? 22 : 17 };
  // Create the Android notification channel that uses NearKart's bundled alert sound.
  useEffect(() => {
    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('nearkart-alerts', {
        name: 'NearKart Alerts',
        importance: Notifications.AndroidImportance.MAX,
        sound: 'nearkart_notification.wav',
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1457c5',
      }).catch((error) => console.log('Notification channel setup error:', error));
    }
  }, []);

  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('ssupportnearkert@gmail.com');
  const [password, setPassword] = useState('');
  const [requests, setRequests] = useState([]);
  const [shops, setShops] = useState([]);
  const [shopSummary, setShopSummary] = useState({});
  const [activeTab, setActiveTab] = useState('shops');
  const [shopsLoading, setShopsLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [booting, setBooting] = useState(true);
  const [busyId, setBusyId] = useState('');
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState('');
  const [masterProducts, setMasterProducts] = useState([]);
  const [masterLoading, setMasterLoading] = useState(false);
  const [masterName, setMasterName] = useState('');
  const [masterBrand, setMasterBrand] = useState('');
  const [masterCategory, setMasterCategory] = useState('Grocery');
  const [masterPhoto, setMasterPhoto] = useState(null);
  const [masterSaving, setMasterSaving] = useState(false);
  const [masterSearch, setMasterSearch] = useState('');
  const [masterFilter, setMasterFilter] = useState('All');
  const [editingMasterId, setEditingMasterId] = useState(null);
  const [shopCategories, setShopCategories] = useState([]);
  const [shopCategoryName, setShopCategoryName] = useState('');
  const [shopCategoryOrder, setShopCategoryOrder] = useState('10');
  const [editingShopCategoryId, setEditingShopCategoryId] = useState(null);
  const [shopCategorySaving, setShopCategorySaving] = useState(false);
  const [selectedShopCategoryId, setSelectedShopCategoryId] = useState('');
  const [productCategories, setProductCategories] = useState([]);
  const [categoryName, setCategoryName] = useState('');
  const [categoryOrder, setCategoryOrder] = useState('10');
  const [editingCategoryId, setEditingCategoryId] = useState(null);
  const [categoryIcon, setCategoryIcon] = useState('apps-outline');
  const [categoryIconManual, setCategoryIconManual] = useState(false);
  const [categoryPhoto, setCategoryPhoto] = useState(null);
  const [productUnits, setProductUnits] = useState([]);
  const [categoryUnitMap, setCategoryUnitMap] = useState({});
  const [selectedCategoryUnitIds, setSelectedCategoryUnitIds] = useState([]);
  const [newUnitName, setNewUnitName] = useState('');
  const [editingProductUnitId, setEditingProductUnitId] = useState(null);
  const [unitSortOrder, setUnitSortOrder] = useState('10');
  const [unitSaving, setUnitSaving] = useState(false);
  const [unitsLoading, setUnitsLoading] = useState(false);
  const [categorySaving, setCategorySaving] = useState(false);
  const [categoriesLoading, setCategoriesLoading] = useState(false);
  const [homeCategories, setHomeCategories] = useState([]);
  const [homeCategoryName, setHomeCategoryName] = useState('');
  const [homeCategoryIcon, setHomeCategoryIcon] = useState('basket-outline');
  const [homeCategoryOrder, setHomeCategoryOrder] = useState('10');
  const [homeCategoryPhoto, setHomeCategoryPhoto] = useState(null);
  const [editingHomeCategoryId, setEditingHomeCategoryId] = useState(null);
  const [homeCategorySaving, setHomeCategorySaving] = useState(false);
  const [homeCategoriesLoading, setHomeCategoriesLoading] = useState(false);
  const [homeDesigns, setHomeDesigns] = useState([]);
  const [homeDesignId, setHomeDesignId] = useState(null);
  const [homeDesignName, setHomeDesignName] = useState('Buyer Home Design');
  const [homeDesignConfig, setHomeDesignConfig] = useState(JSON.stringify({ schema_version: 1, page: {}, sections: [
    { id: 'hero-banner', type: 'banner', title: 'Shop local, shop smart', subtitle: 'Discover great products near you', image_url: '', background: '#123b70', enabled: true },
    { id: 'welcome-copy', type: 'text', title: 'Explore NearKart', subtitle: 'Your neighbourhood marketplace', enabled: true },
    { id: 'home-categories', type: 'categories', title: 'Shop by category', enabled: true },
    { id: 'featured-products', type: 'products', title: 'Popular products', limit: 8, enabled: true }
  ] }, null, 2));
  const [homeDesignSaving, setHomeDesignSaving] = useState(false);
  const [homeDesignLoading, setHomeDesignLoading] = useState(false);
  const [uiTarget, setUiTarget] = useState('buyer');
  const [uiScreenKey, setUiScreenKey] = useState('home');
  const [variantTemplates, setVariantTemplates] = useState([]);
  const [variantCategory, setVariantCategory] = useState('');
  const [variantProductType, setVariantProductType] = useState('General');
  const [variantOptionsText, setVariantOptionsText] = useState('[{"name":"Size","values":["S","M","L","XL"]}]');
  const [editingVariantTemplate, setEditingVariantTemplate] = useState(null);
  const [variantTemplateSaving, setVariantTemplateSaving] = useState(false);
  const [variantTemplatesLoading, setVariantTemplatesLoading] = useState(false);
  const activeCategories = productCategories.filter((item) => item.is_active).map((item) => item.name);

  // Keep the Admin access token fresh. Supabase access tokens expire; rotate
  // the refresh token and persist both tokens before protected operations.
  const getValidAdminSession = async (current) => {
    if (!current?.access_token) throw new Error('Please sign in again.');
    try {
      await request('/auth/v1/user', 'GET', undefined, current.access_token);
      return current;
    } catch (e) {
      if (![401, 403].includes(e.status) || !current.refresh_token) throw e;
    }
    const refreshed = await request('/auth/v1/token?grant_type=refresh_token', 'POST', {
      refresh_token: current.refresh_token,
    });
    if (!refreshed.access_token || !refreshed.refresh_token) {
      throw new Error('Admin session expired. Please sign in again.');
    }
    const next = {
      access_token: refreshed.access_token,
      refresh_token: refreshed.refresh_token,
      user: refreshed.user || current.user,
    };
    setSession(next);
    await writeAdminSession(JSON.stringify(next));
    return next;
  };

  const loadRequests = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setLoading(true);
    try {
      const data = await request('/rest/v1/rpc/get_admin_subscription_requests', 'POST', { p_status: 'pending' }, s.access_token);
      setRequests(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.status === 401) {
        await clearAdminSession();
        setSession(null);
        Alert.alert('Login expired', 'Please dobara login karo.');
      } else {
        Alert.alert('Requests load nahi hui', e.message);
      }
    } finally {
      setLoading(false);
    }
  }, [session]);

  const loadMasterProducts = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setMasterLoading(true);
    try {
      const data = await request('/rest/v1/master_products?select=id,name,category,image_url,brand_name,company_name,created_at,created_by&order=created_at.desc', 'GET', undefined, s.access_token);
      setMasterProducts(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.status === 401) {
        await clearAdminSession();
        setSession(null);
        Alert.alert('Login expired', 'Please dobara login karo.');
      } else Alert.alert('Master products load nahi hue', e.message);
    } finally { setMasterLoading(false); }
  }, [session]);

  const loadShopCategories = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    try {
      const rows = await request('/rest/v1/shop_categories?select=id,name,icon_name,image_url,is_active,sort_order&order=sort_order.asc,name.asc', 'GET', undefined, s.access_token);
      setShopCategories(Array.isArray(rows) ? rows : []);
    } catch (e) { if (e.status === 401) { await clearAdminSession(); setSession(null); Alert.alert('Login expired', 'Please dobara login karo.'); } else Alert.alert('Shop categories load nahi hui', e.message); }
  }, [session]);

  const saveShopCategory = async () => {
    const name = shopCategoryName.trim().replace(/\s+/g, ' ');
    if (!name) { Alert.alert('Name required', 'Shop Category ka naam enter karo.'); return; }
    setShopCategorySaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      const duplicate = shopCategories.some(x => x.name.trim().toLowerCase() === name.toLowerCase() && x.id !== editingShopCategoryId);
      if (duplicate) throw new Error('Ye Shop Category pehle se maujood hai.');
      const body = { name, icon_name: categoryIconForName(name), sort_order: Math.max(0, Number(shopCategoryOrder) || 0), updated_at: new Date().toISOString() };
      if (editingShopCategoryId) await request('/rest/v1/shop_categories?id=eq.' + encodeURIComponent(editingShopCategoryId), 'PATCH', body, activeSession.access_token);
      else await request('/rest/v1/shop_categories', 'POST', { ...body, created_by: activeSession.user.id, is_active: true }, activeSession.access_token);
      setShopCategoryName(''); setShopCategoryOrder(String((shopCategories.length + 1) * 10)); setEditingShopCategoryId(null);
      await Promise.all([loadShopCategories(activeSession), loadCategories(activeSession)]);
      Alert.alert('Saved', 'Shop Category save ho gayi.');
    } catch (e) { Alert.alert('Shop Category save nahi hui', e.message); }
    finally { setShopCategorySaving(false); }
  };

  const toggleShopCategoryActive = (item) => {
    const nextActive = !item.is_active;
    Alert.alert(nextActive ? 'Restore Shop Category?' : 'Deactivate Shop Category?', nextActive ? 'Shop Category dobara available hogi.' : 'Is category ke existing products delete nahi honge.', [
      { text: 'Cancel', style: 'cancel' },
      { text: nextActive ? 'Restore' : 'Deactivate', onPress: async () => {
        setShopCategorySaving(true);
        try { const activeSession = await getValidAdminSession(session); await request('/rest/v1/shop_categories?id=eq.' + encodeURIComponent(item.id), 'PATCH', { is_active: nextActive, updated_at: new Date().toISOString() }, activeSession.access_token); await Promise.all([loadShopCategories(activeSession), loadCategories(activeSession)]); }
        catch (e) { Alert.alert('Shop Category update nahi hui', e.message); }
        finally { setShopCategorySaving(false); }
      }}
    ]);
  };

  const loadCategories = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setCategoriesLoading(true);
    try {
      const data = await request('/rest/v1/product_categories?select=id,name,icon_name,image_url,banner_url,is_active,sort_order,shop_category_id&order=sort_order.asc,name.asc', 'GET', undefined, s.access_token);
      setProductCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.status === 401) {
        await clearAdminSession();
        setSession(null);
        Alert.alert('Login expired', 'Please dobara login karo.');
      } else Alert.alert('Categories load nahi hui', e.message);
    } finally {
      setCategoriesLoading(false);
    }
  }, [session]);

  const loadCategoryUnits = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setUnitsLoading(true);
    try {
      const [units, mappings] = await Promise.all([
        request('/rest/v1/product_units?select=id,name,is_active,sort_order&order=sort_order.asc,name.asc', 'GET', undefined, s.access_token),
        request('/rest/v1/product_category_units?select=category_id,unit_id', 'GET', undefined, s.access_token),
      ]);
      setProductUnits(Array.isArray(units) ? units : []);
      const grouped = {};
      (Array.isArray(mappings) ? mappings : []).forEach(row => {
        if (!grouped[row.category_id]) grouped[row.category_id] = [];
        grouped[row.category_id].push(row.unit_id);
      });
      setCategoryUnitMap(grouped);
    } catch (e) {
      if (e.status === 401) { await clearAdminSession(); setSession(null); Alert.alert('Login expired', 'Please dobara login karo.'); }
      else Alert.alert('Units load nahi hui', e.message);
    } finally { setUnitsLoading(false); }
  }, [session]);

  const addProductUnit = async () => {
    const name = newUnitName.trim().replace(/\s+/g, ' ');
    if (!name) { Alert.alert('Unit required', 'Unit ka naam enter karo.'); return; }
    const duplicate = productUnits.find(x => x.name.trim().toLowerCase() === name.toLowerCase() && x.id !== editingProductUnitId);
    if (duplicate) { Alert.alert('Duplicate unit', 'Ye unit pehle se maujood hai. Existing unit ko select ya restore karo.'); return; }
    setUnitSaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      const body = { name, sort_order: Math.max(0, Number(unitSortOrder) || 0), updated_at: new Date().toISOString() };
      if (editingProductUnitId) {
        await request('/rest/v1/product_units?id=eq.' + encodeURIComponent(editingProductUnitId), 'PATCH', body, activeSession.access_token);
      } else {
        const existing = productUnits.find(x => x.name.trim().toLowerCase() === name.toLowerCase());
        if (existing) {
          if (!existing.is_active) await request('/rest/v1/product_units?id=eq.' + encodeURIComponent(existing.id), 'PATCH', { is_active: true, updated_at: new Date().toISOString() }, activeSession.access_token);
          if (!selectedCategoryUnitIds.includes(existing.id)) setSelectedCategoryUnitIds(prev => [...prev, existing.id]);
        } else {
          await request('/rest/v1/product_units', 'POST', { ...body, created_by: activeSession.user.id, is_active: true }, activeSession.access_token);
          const rows = await request('/rest/v1/product_units?select=id,name,is_active,sort_order&order=sort_order.asc,name.asc', 'GET', undefined, activeSession.access_token);
          const created = (Array.isArray(rows) ? rows : []).find(x => x.name.trim().toLowerCase() === name.toLowerCase());
          if (created) setSelectedCategoryUnitIds(prev => [...new Set([...prev, created.id])]);
        }
      }
      const wasEditing = !!editingProductUnitId;
      setEditingProductUnitId(null); setNewUnitName(''); setUnitSortOrder(String((productUnits.length + 1) * 10));
      await loadCategoryUnits(activeSession);
      Alert.alert('Saved', wasEditing ? 'Unit ka naam aur order update ho gaya. Existing products ki saved units change nahi hui.' : 'Unit add/restore ho gayi. Is category ke liye select bhi kar di hai.');
    } catch (e) { Alert.alert('Unit save nahi hui', e.message); }
    finally { setUnitSaving(false); }
  };

  const toggleProductUnitActive = (item) => {
    const nextActive = !item.is_active;
    Alert.alert(nextActive ? 'Restore unit?' : 'Deactivate unit?', nextActive ? 'Unit dobara Seller product forms mein available hogi.' : 'Unit naye product selection se hide hogi. Existing product records ki saved unit value change nahi hogi.', [
      { text: 'Cancel', style: 'cancel' },
      { text: nextActive ? 'Restore' : 'Deactivate', style: nextActive ? 'default' : 'destructive', onPress: async () => {
        setUnitSaving(true);
        try {
          const activeSession = await getValidAdminSession(session);
          await request('/rest/v1/product_units?id=eq.' + encodeURIComponent(item.id), 'PATCH', { is_active: nextActive, updated_at: new Date().toISOString() }, activeSession.access_token);
          await loadCategoryUnits(activeSession);
        } catch (e) { Alert.alert('Unit update nahi hui', e.message); }
        finally { setUnitSaving(false); }
      }},
    ]);
  };

  const startEditProductUnit = (item) => {
    setEditingProductUnitId(item.id);
    setNewUnitName(item.name || '');
    setUnitSortOrder(String(item.sort_order ?? 0));
  };

  const loadHomeCategories = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setHomeCategoriesLoading(true);
    try {
      const data = await request('/rest/v1/home_categories?select=id,name,icon_name,image_url,is_active,sort_order&order=sort_order.asc,name.asc', 'GET', undefined, s.access_token);
      setHomeCategories(Array.isArray(data) ? data : []);
    } catch (e) {
      if (e.status === 401) { await clearAdminSession(); setSession(null); Alert.alert('Login expired', 'Please dobara login karo.'); }
      else Alert.alert('Home categories load nahi hui', e.message);
    } finally { setHomeCategoriesLoading(false); }
  }, [session]);


  const loadHomeDesigns = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setHomeDesignLoading(true);
    try {
      const path = '/rest/v1/app_ui_designs?select=id,app_target,screen_key,name,status,config,version,updated_at,published_at&app_target=eq.' + encodeURIComponent(uiTarget) + '&screen_key=eq.' + encodeURIComponent(uiScreenKey) + '&order=updated_at.desc';
      const rows = await request(path, 'GET', undefined, s.access_token);
      const list = Array.isArray(rows) ? rows : [];
      setHomeDesigns(list);
      if (homeDesignId) {
        const current = list.find((x) => x.id === homeDesignId);
        if (current) { setHomeDesignName(current.name); setHomeDesignConfig(JSON.stringify(current.config || { schema_version: 1, page: {}, sections: [] }, null, 2)); }
        else { setHomeDesignId(null); }
      }
    } catch (e) {
      Alert.alert('UI Design Studio load nahi hua', e.message);
    } finally { setHomeDesignLoading(false); }
  }, [session, homeDesignId, uiTarget, uiScreenKey]);

  useEffect(() => { if (session?.access_token && activeTab === 'designstudio') { setHomeDesignId(null); loadHomeDesigns(); } }, [uiTarget, uiScreenKey, activeTab]);

  const startNewHomeDesign = () => {
    setHomeDesignId(null);
    setHomeDesignName((uiTarget === 'buyer' ? 'Buyer ' : 'Seller ') + uiScreenKey.replace(/-/g, ' ').replace(/\\b\\w/g, (x) => x.toUpperCase()) + ' Design');
    const starterSections = uiTarget === 'buyer' && uiScreenKey === 'home' ? [
      { id: 'hero-banner', type: 'banner', title: 'Shop local, shop smart', subtitle: 'Discover great products near you', background: '#123b70', enabled: true },
      { id: 'home-categories', type: 'categories', title: 'Shop by category', enabled: true },
      { id: 'featured-products', type: 'products', title: 'Popular products', limit: 8, enabled: true },
      { id: 'nearby-shops', type: 'shops', title: 'Shops near you', limit: 6, enabled: true }
    ] : [];
    setHomeDesignConfig(JSON.stringify({ schema_version: 1, page: { background: '#07172f', surface_color: '#122b4d', primary_color: '#1457c5', accent_color: '#20c5df', text_color: '#f3f7ff', muted_text_color: '#a9bdd8', border_radius: 16, content_spacing: 14 }, sections: starterSections }, null, 2));
  };

  const saveHomeDesign = async () => {
    const name = homeDesignName.trim();
    if (!name) { Alert.alert('Name required', 'Design ka naam enter karo.'); return; }
    let config;
    try {
      config = JSON.parse(homeDesignConfig);
      if (!config || Number(config.schema_version) !== 1 || typeof config.page !== 'object' || Array.isArray(config.page) || !Array.isArray(config.sections)) throw new Error('schema_version 1, page object aur sections array required hai.');
      if (config.sections.length > 30) throw new Error('Ek screen mein maximum 30 sections allowed hain.');
      if (uiTarget === 'buyer' && uiScreenKey === 'home' && config.sections.length === 0) throw new Error('Buyer Home ke liye kam se kam ek supported section add karo.');
      config.sections.forEach((section, index) => {
        if (!section || typeof section !== 'object') throw new Error('Section ' + (index + 1) + ' invalid hai.');
        section.id = String(section.id || ('section-' + (index + 1))).slice(0, 60);
        section.enabled = section.enabled !== false;
      });
    } catch (e) { Alert.alert('Design JSON check karo', e.message); return; }
    setHomeDesignSaving(true);
    try {
      const s = await getValidAdminSession(session);
      const body = { app_target: uiTarget, screen_key: uiScreenKey, name, config, status: 'draft', updated_by: s.user.id, updated_at: new Date().toISOString() };
      if (homeDesignId) {
        await request('/rest/v1/app_ui_designs?id=eq.' + encodeURIComponent(homeDesignId), 'PATCH', body, s.access_token);
      } else {
        await request('/rest/v1/app_ui_designs', 'POST', { ...body, created_by: s.user.id }, s.access_token);
      }
      const savedRows = await request('/rest/v1/app_ui_designs?select=id,name,config,status,version&app_target=eq.' + encodeURIComponent(uiTarget) + '&screen_key=eq.' + encodeURIComponent(uiScreenKey) + '&name=eq.' + encodeURIComponent(name) + '&status=eq.draft&order=updated_at.desc&limit=1', 'GET', undefined, s.access_token);
      const saved = Array.isArray(savedRows) ? savedRows[0] : null;
      if (!saved?.id) throw new Error('Draft save hua, lekin saved design ID load nahi hui. Reload karke check karo.');
      setHomeDesignId(saved.id);
      setHomeDesignName(saved.name);
      setHomeDesignConfig(JSON.stringify(saved.config || config, null, 2));
      await loadHomeDesigns(s);
      Alert.alert('Draft saved', 'Design save ho gaya. App par tab tak live nahi hoga jab tak Publish nahi karoge.');
    } catch (e) { Alert.alert('Design save nahi hua', e.message); }
    finally { setHomeDesignSaving(false); }
  };

  const publishHomeDesign = async () => {
    if (!homeDesignId) { Alert.alert('Save first', 'Pehle design ko Save Draft karo.'); return; }
    setHomeDesignSaving(true);
    try {
      const s = await getValidAdminSession(session);
      const config = JSON.parse(homeDesignConfig);
      if (uiTarget === 'buyer' && uiScreenKey === 'home') config.page = { ...(config.page || {}), layout_mode: 'custom' };
      const currentRows = await request('/rest/v1/app_ui_designs?id=eq.' + encodeURIComponent(homeDesignId) + '&select=id,app_target,screen_key,name,config,status,version', 'GET', undefined, s.access_token);
      const current = Array.isArray(currentRows) ? currentRows[0] : null;
      if (!current) throw new Error('Design record nahi mila. Reload karke try karo.');
      const nextVersion = Number(current.version || 0) + 1;
      await request('/rest/v1/app_ui_designs?app_target=eq.' + encodeURIComponent(uiTarget) + '&screen_key=eq.' + encodeURIComponent(uiScreenKey) + '&status=eq.published&id=neq.' + encodeURIComponent(homeDesignId), 'PATCH', { status: 'archived', updated_by: s.user.id }, s.access_token);
      await request('/rest/v1/app_ui_design_versions', 'POST', { design_id: homeDesignId, version: nextVersion, name: homeDesignName, config, status: 'published', created_by: s.user.id }, s.access_token);
      await request('/rest/v1/app_ui_designs?id=eq.' + encodeURIComponent(homeDesignId), 'PATCH',
        { app_target: uiTarget, screen_key: uiScreenKey, name: homeDesignName, config, status: 'published', version: nextVersion, published_at: new Date().toISOString(), updated_by: s.user.id }, s.access_token);
      await loadHomeDesigns(s);
      Alert.alert('Published', uiTarget.toUpperCase() + ' · ' + uiScreenKey + ' design publish ho gaya. Sirf connected renderer controls apply honge.');
    } catch (e) { Alert.alert('Publish nahi hua', e.message); }
    finally { setHomeDesignSaving(false); }
  };

  const deleteHomeDesign = (item) => {
    Alert.alert('Delete design?', '“' + item.name + '” permanently delete hoga. Published design ko pehle unpublish karo.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => {
        setHomeDesignSaving(true);
        try {
          const s = await getValidAdminSession(session);
          await request('/rest/v1/buyer_homepage_designs?id=eq.' + encodeURIComponent(item.id) + '&status=neq.published', 'DELETE', undefined, s.access_token);
          if (homeDesignId === item.id) startNewHomeDesign();
          await loadHomeDesigns(s);
        } catch (e) { Alert.alert('Delete nahi hua', e.message); }
        finally { setHomeDesignSaving(false); }
      }}
    ]);
  };

  const pickCategoryAsset = async (setter, aspect = [1, 1]) => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { Alert.alert('Permission required', 'Gallery permission allow karo.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect, quality: 1 });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      let chosen = null;
      for (const width of [1000, 800, 640, 520]) {
        for (const quality of [0.78, 0.66, 0.54, 0.44]) {
          const out = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width } }], { compress: quality, format: ImageManipulator.SaveFormat.JPEG, base64: true });
          if (out.base64 && out.base64.length * 0.75 <= 950 * 1024) { chosen = { uri: out.uri, dataUri: 'data:image/jpeg;base64,' + out.base64 }; break; }
        }
        if (chosen) break;
      }
      if (!chosen) throw new Error('Photo compress nahi hui. Dusri photo try karo.');
      setter(chosen);
    } catch (e) { Alert.alert('Photo select nahi hui', e.message || 'Please try again.'); }
  };

  const deleteStoredImage = async (imageUrl, activeSession) => {
    if (!imageUrl || !activeSession?.access_token) return true;
    try {
      const marker = '/storage/v1/object/public/';
      const at = imageUrl.indexOf(marker);
      if (at < 0) return false;
      const tail = imageUrl.slice(at + marker.length);
      const slash = tail.indexOf('/');
      if (slash < 1) return false;
      const bucket = tail.slice(0, slash);
      const objectPath = decodeURIComponent(tail.slice(slash + 1));
      const response = await fetch(IMAGE_URL + '/storage/v1/object/' + encodeURIComponent(bucket), {
        method: 'DELETE',
        headers: { apikey: IMAGE_KEY, Authorization: 'Bearer ' + activeSession.access_token, 'Content-Type': 'application/json' },
        body: JSON.stringify({ prefixes: [objectPath] }),
      });
      return response.ok;
    } catch (e) { return false; }
  };

  const uploadCategoryAsset = async (photo, folder, activeSession) => {
    if (!photo?.dataUri) return photo?.uri || null;
    const uploaded = await fetch(IMAGE_URL + '/functions/v1/upload-nearkart-image', {
      method: 'POST',
      headers: { apikey: IMAGE_KEY, Authorization: 'Bearer ' + activeSession.access_token, 'x-main-apikey': SUPABASE_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ data_uri: photo.dataUri, folder }),
    });
    const result = await uploaded.json().catch(() => ({}));
    if (!uploaded.ok || !result.url) throw new Error(result.error || 'Image upload failed.');
    return result.url;
  };

  const saveHomeCategory = async () => {
    const name = homeCategoryName.trim().replace(/\s+/g, ' ');
    if (!name) { Alert.alert('Name required', 'Home category ka naam enter karo.'); return; }
    if (!session?.access_token) return;
    setHomeCategorySaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      if (homeCategories.some(x => x.name.trim().toLowerCase() === name.toLowerCase() && x.id !== editingHomeCategoryId)) throw new Error('Ye Home category pehle se maujood hai.');
      const old = homeCategories.find(x => x.id === editingHomeCategoryId);
      const imageUrl = homeCategoryPhoto?.remove ? null : (await uploadCategoryAsset(homeCategoryPhoto, 'home-categories', activeSession) || old?.image_url || null);
      const body = { name, icon_name: homeCategoryIcon.trim() || 'storefront-outline', image_url: imageUrl, sort_order: Math.max(0, Number(homeCategoryOrder) || 0), updated_at: new Date().toISOString() };
      if (editingHomeCategoryId) await request('/rest/v1/home_categories?id=eq.' + encodeURIComponent(editingHomeCategoryId), 'PATCH', body, activeSession.access_token);
      else await request('/rest/v1/home_categories', 'POST', { ...body, created_by: activeSession.user.id, is_active: true }, activeSession.access_token);
      const homeOldReplaced = old?.image_url && old.image_url !== imageUrl;
      const homeImageCleanupOk = !homeOldReplaced || await deleteStoredImage(old.image_url, activeSession);
      setHomeCategoryName(''); setHomeCategoryIcon('basket-outline'); setHomeCategoryOrder(String((homeCategories.length + 1) * 10)); setHomeCategoryPhoto(null); setEditingHomeCategoryId(null);
      await loadHomeCategories(activeSession);
      Alert.alert('Saved', homeImageCleanupOk === false ? 'Home category save ho gayi, lekin purani photo Storage se delete nahi hui. Permission check zaroori hai.' : 'Home category save ho gayi; replaced/removed photo cleanup bhi ho gaya.');
    } catch (e) { Alert.alert('Home category save nahi hui', e.message); }
    finally { setHomeCategorySaving(false); }
  };

  const toggleHomeCategoryActive = async (item) => {
    setHomeCategorySaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      await request('/rest/v1/home_categories?id=eq.' + encodeURIComponent(item.id), 'PATCH', { is_active: !item.is_active, updated_at: new Date().toISOString() }, activeSession.access_token);
      await loadHomeCategories(activeSession);
    } catch (e) { Alert.alert('Home category update nahi hui', e.message); }
    finally { setHomeCategorySaving(false); }
  };

  const loadVariantTemplates = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setVariantTemplatesLoading(true);
    try {
      const data = await request('/rest/v1/product_variant_templates?select=id,category_name,product_type,options,is_active,updated_at&order=category_name.asc,product_type.asc', 'GET', undefined, s.access_token);
      setVariantTemplates(Array.isArray(data) ? data : []);
    } catch (e) { Alert.alert('Variant templates load nahi hue', e.message); }
    finally { setVariantTemplatesLoading(false); }
  }, [session]);

  const saveVariantTemplate = async () => {
    if (!session?.access_token || !variantCategory) { Alert.alert('Category required', 'Category select karo.'); return; }
    let options;
    try { options = JSON.parse(variantOptionsText); } catch (e) { Alert.alert('Invalid JSON', 'Options ko valid JSON format mein likho.'); return; }
    if (!Array.isArray(options) || options.some(x => !x || typeof x.name !== 'string' || !Array.isArray(x.values))) {
      Alert.alert('Invalid options', 'Har option mein name aur values array hona chahiye.'); return;
    }
    setVariantTemplateSaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      const body = { category_name: variantCategory, product_type: variantProductType.trim() || 'General', options, is_active: true, updated_at: new Date().toISOString() };
      if (editingVariantTemplate) {
        await request('/rest/v1/product_variant_templates?id=eq.' + encodeURIComponent(editingVariantTemplate), 'PATCH', body, activeSession.access_token);
      } else {
        await request('/rest/v1/product_variant_templates', 'POST', body, activeSession.access_token);
      }
      setEditingVariantTemplate(null);
      await loadVariantTemplates(activeSession);
      Alert.alert('Saved', 'Category ke variant options save ho gaye.');
    } catch (e) { Alert.alert('Save failed', e.message); }
    finally { setVariantTemplateSaving(false); }
  };

  const saveCategory = async () => {
    const name = categoryName.trim().replace(/\s+/g, ' ');
    if (!name) { Alert.alert('Name required', 'Category ka naam enter karo.'); return; }
    if (!session?.access_token) return;
    setCategorySaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      if (!selectedShopCategoryId) throw new Error('Pehle parent Shop Category select karo.');
      const duplicate = productCategories.some((item) => item.name.trim().toLowerCase() === name.toLowerCase() && item.id !== editingCategoryId);
      if (duplicate) throw new Error('Is Shop Category ke andar ye Product Category pehle se maujood hai.');
      const oldCategory = productCategories.find(item => item.id === editingCategoryId);
      const iconName = categoryIconManual ? categoryIcon : categoryIconForName(name);
      const imageUrl = categoryPhoto?.remove ? null : (await uploadCategoryAsset(categoryPhoto, 'product-category-icons', activeSession) || oldCategory?.image_url || null);
      const body = { name, shop_category_id: selectedShopCategoryId, icon_name: iconName, image_url: imageUrl, sort_order: Math.max(0, Number(categoryOrder) || 0), updated_at: new Date().toISOString() };
      let categoryId = editingCategoryId;
      if (categoryId) {
        await request('/rest/v1/product_categories?id=eq.' + encodeURIComponent(categoryId), 'PATCH', body, activeSession.access_token);
        // Master catalogue stores the Product Category label as text; keep every
        // Admin master product and category-wise variant template in sync on rename.
        if (oldCategory && oldCategory.name !== name) {
          await request('/rest/v1/master_products?category=eq.' + encodeURIComponent(oldCategory.name), 'PATCH', { category: name, updated_at: new Date().toISOString() }, activeSession.access_token);
          await request('/rest/v1/product_variant_templates?category_name=eq.' + encodeURIComponent(oldCategory.name), 'PATCH', { category_name: name, updated_at: new Date().toISOString() }, activeSession.access_token);
        }
      } else {
        await request('/rest/v1/product_categories', 'POST', { ...body, created_by: activeSession.user.id, is_active: true }, activeSession.access_token);
        const createdRows = await request('/rest/v1/product_categories?select=id&name=eq.' + encodeURIComponent(name) + '&shop_category_id=eq.' + encodeURIComponent(selectedShopCategoryId), 'GET', undefined, activeSession.access_token);
        categoryId = Array.isArray(createdRows) ? createdRows[0]?.id : null;
      }
      if (!categoryId) throw new Error('Category save ho gayi, lekin uski ID load nahi hui. Dobara edit karke units assign karo.');
      const categoryImageCleanupOk = !oldCategory?.image_url || oldCategory.image_url === imageUrl || await deleteStoredImage(oldCategory.image_url, activeSession);
      const selected = [...new Set(selectedCategoryUnitIds)];
      const current = categoryUnitMap[categoryId] || [];
      const removeIds = current.filter(id => !selected.includes(id));
      const addIds = selected.filter(id => !current.includes(id));
      for (const unitId of removeIds) {
        await request('/rest/v1/product_category_units?category_id=eq.' + encodeURIComponent(categoryId) + '&unit_id=eq.' + encodeURIComponent(unitId), 'DELETE', undefined, activeSession.access_token);
      }
      if (addIds.length) {
        await request('/rest/v1/product_category_units', 'POST', addIds.map(unit_id => ({ category_id: categoryId, unit_id })), activeSession.access_token);
      }
      setCategoryName(''); setSelectedShopCategoryId(''); setCategoryOrder(String((productCategories.length + 1) * 10));
      setCategoryIcon('apps-outline'); setCategoryIconManual(false); setCategoryPhoto(null);
      setSelectedCategoryUnitIds([]); setEditingCategoryId(null);
      await Promise.all([loadCategories(activeSession), loadCategoryUnits(activeSession)]);
      Alert.alert('Saved', categoryImageCleanupOk === false ? 'Category save ho gayi, lekin purani photo Storage se delete nahi hui. Permission check zaroori hai.' : (editingCategoryId ? 'Category, icon, photo aur units update ho gaye.' : 'New category, icon, photo aur units add ho gaye.'));
    } catch (e) {
      Alert.alert('Category save nahi hui', e.message);
    } finally {
      setCategorySaving(false);
    }
  };

  const toggleCategoryActive = (item) => {
    const nextActive = !item.is_active;
    Alert.alert(nextActive ? 'Restore category?' : 'Remove category?', nextActive ? 'Category dobara product selection mein dikhne lagegi.' : 'Category product selection se hide hogi. Existing products delete nahi honge.', [
      { text: 'Cancel', style: 'cancel' },
      { text: nextActive ? 'Restore' : 'Remove', style: nextActive ? 'default' : 'destructive', onPress: async () => {
        setCategorySaving(true);
        try {
          const activeSession = await getValidAdminSession(session);
          await request('/rest/v1/product_categories?id=eq.' + encodeURIComponent(item.id), 'PATCH', { is_active: nextActive }, activeSession.access_token);
          await loadCategories(activeSession);
        } catch (e) {
          Alert.alert('Category update nahi hui', e.message);
        } finally {
          setCategorySaving(false);
        }
      }},
    ]);
  };

  const pickMasterPhoto = async () => {
    try {
      const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) { Alert.alert('Permission required', 'Gallery permission allow karo.'); return; }
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'], allowsEditing: true, aspect: [1, 1], quality: 1,
      });
      if (result.canceled || !result.assets?.[0]?.uri) return;
      let chosen = null;
      for (const width of [900, 760, 640, 520]) {
        for (const quality of [0.78, 0.66, 0.54, 0.44]) {
          const out = await ImageManipulator.manipulateAsync(result.assets[0].uri, [{ resize: { width } }], {
            compress: quality, format: ImageManipulator.SaveFormat.JPEG, base64: true,
          });
          if (out.base64 && out.base64.length * 0.75 <= 950 * 1024) {
            chosen = { uri: out.uri, dataUri: 'data:image/jpeg;base64,' + out.base64 };
            break;
          }
        }
        if (chosen) break;
      }
      if (!chosen) throw new Error('Photo compress nahi hui. Dusri photo try karo.');
      setMasterPhoto(chosen);
    } catch (e) { Alert.alert('Photo select nahi hui', e.message || 'Please try again.'); }
  };

  const startEditMasterProduct = (product) => {
    setEditingMasterId(product.id);
    setMasterName(product.name || '');
    setMasterBrand(product.brand_name || '');
    setMasterCategory(product.category || 'Grocery');
    setMasterPhoto(product.image_url ? { uri: product.image_url, dataUri: null } : null);
  };

  const cancelEditMasterProduct = () => {
    setEditingMasterId(null);
    setMasterName('');
    setMasterBrand('');
    setMasterCategory('Grocery');
    setMasterPhoto(null);
  };

  const saveMasterProduct = async () => {
    const name = masterName.trim();
    if (!name) { Alert.alert('Product name required', 'Product ka naam enter karo.'); return; }
    if (!editingMasterId && !masterPhoto?.dataUri) { Alert.alert('Photo required', 'Product photo select karo.'); return; }
    if (!session?.access_token) return;
    setMasterSaving(true);
    try {
      const activeSession = await getValidAdminSession(session);
      const oldMasterPhotoUrl = masterProducts.find(p => p.id === editingMasterId)?.image_url || null;
      let imageUrl = masterPhoto?.remove ? null : oldMasterPhotoUrl;
      if (masterPhoto?.dataUri) {
        const uploaded = await fetch(IMAGE_URL + '/functions/v1/upload-nearkart-image', {
          method: 'POST',
          headers: {
            apikey: IMAGE_KEY,
            Authorization: 'Bearer ' + activeSession.access_token,
            'x-main-apikey': SUPABASE_KEY,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ data_uri: masterPhoto.dataUri, folder: 'products' }),
        });
        const imageResult = await uploaded.json().catch(() => ({}));
        if (!uploaded.ok || !imageResult.url) throw new Error(imageResult.error || 'Product photo upload failed.');
        imageUrl = imageResult.url;
      }
      const productData = { name, category: masterCategory, image_url: imageUrl, brand_name: masterBrand.trim() || null };
      if (editingMasterId) {
        await request('/rest/v1/master_products?id=eq.' + encodeURIComponent(editingMasterId), 'PATCH', productData, activeSession.access_token);
      } else {
        await request('/rest/v1/master_products', 'POST', { ...productData, created_by: session.user.id }, activeSession.access_token);
      }
      const wasEditing = !!editingMasterId;
      const productImageCleanupOk = !oldMasterPhotoUrl || oldMasterPhotoUrl === imageUrl || await deleteStoredImage(oldMasterPhotoUrl, activeSession);
      cancelEditMasterProduct();
      Alert.alert(wasEditing ? 'Updated' : 'Saved', productImageCleanupOk === false ? 'Product save ho gaya, lekin purani photo Storage se delete nahi hui. Permission check zaroori hai.' : (wasEditing ? 'Master product update ho gaya; purani photo cleanup bhi ho gaya.' : 'Master catalogue mein product add ho gaya.'));
      await loadMasterProducts(activeSession);
    } catch (e) { Alert.alert(editingMasterId ? 'Product update nahi hua' : 'Product save nahi hua', e.message); }
    finally { setMasterSaving(false); }
  };

  const loadShopManagement = useCallback(async (activeSession) => {
    const s = activeSession || session;
    if (!s?.access_token) return;
    setShopsLoading(true);
    try {
      const data = await request('/rest/v1/rpc/get_admin_shop_management', 'POST', {}, s.access_token);
      setShops(Array.isArray(data?.shops) ? data.shops : []);
      setShopSummary(data?.summary || {});
    } catch (e) {
      if (e.status === 401) {
        await clearAdminSession();
        setSession(null);
        Alert.alert('Login expired', 'Please dobara login karo.');
      } else {
        Alert.alert('Shop details load nahi hui', e.message);
      }
    } finally {
      setShopsLoading(false);
    }
  }, [session]);

  useEffect(() => {
    (async () => {
      try {
        const saved = await readAdminSession();
        if (saved) {
          const parsed = JSON.parse(saved);
          if (parsed?.access_token) {
            const activeSession = await getValidAdminSession(parsed);
            setSession(activeSession);
            await Promise.all([loadRequests(activeSession), loadShopManagement(activeSession), loadMasterProducts(activeSession), loadShopCategories(activeSession), loadCategories(activeSession), loadCategoryUnits(activeSession)]);
          }
        }
      } catch (e) {}
      setBooting(false);
    })();
  }, []);

  const login = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Details required', 'Email aur password enter karo.');
      return;
    }
    setLoading(true);
    try {
      const data = await request('/auth/v1/token?grant_type=password', 'POST', {
        email: email.trim().toLowerCase(),
        password,
      });
      if (!data.access_token || !data.user?.id) throw new Error('Login response incomplete.');
      const next = { access_token: data.access_token, refresh_token: data.refresh_token, user: data.user };
      setSession(next);
      await writeAdminSession(JSON.stringify(next));
      setPassword('');
      await Promise.all([loadRequests(next), loadShopManagement(next), loadMasterProducts(next), loadShopCategories(next), loadCategories(next), loadCategoryUnits(next)]);
    } catch (e) {
      Alert.alert('Login failed', e.message);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try { if (session?.access_token) await request('/auth/v1/logout', 'POST', {}, session.access_token); } catch (e) {}
    await clearAdminSession();
    setSession(null);
    setRequests([]);
    setShops([]);
    setShopSummary({});
    setMasterProducts([]);
    setProductCategories([]);
  };

  const approve = (item) => {
    Alert.alert('Approve subscription?', 'Payment verify karne ke baad hi ' + (item.shop_name || 'is shop') + ' ko approve karein.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Approve', onPress: async () => {
        setBusyId(item.payment_id || item.id);
        try {
          await request('/rest/v1/rpc/approve_shop_subscription_payment', 'POST',
            { p_payment_id: item.payment_id || item.id }, session.access_token);
          Alert.alert('Approved', 'Subscription approve ho gaya aur shop activate ho gayi.');
          await Promise.all([loadRequests(), loadShopManagement()]);
        } catch (e) { Alert.alert('Approval failed', e.message); }
        finally { setBusyId(''); }
      }},
    ]);
  };

  const reject = async () => {
    if (!rejecting) return;
    const item = rejecting;
    setBusyId(item.payment_id || item.id);
    try {
      await request('/rest/v1/rpc/reject_shop_subscription_payment', 'POST',
        { p_payment_id: item.payment_id || item.id, p_reason: reason.trim() || 'Payment could not be verified' },
        session.access_token);
      setRejecting(null);
      setReason('');
      Alert.alert('Rejected', 'Subscription request reject kar di gayi.');
      await Promise.all([loadRequests(), loadShopManagement()]);
    } catch (e) { Alert.alert('Rejection failed', e.message); }
    finally { setBusyId(''); }
  };

  if (booting) return <View style={styles.center}><ActivityIndicator size="large" color="#1457c5" /></View>;

  if (!session) return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#102b58" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.loginWrap}>
        <View pointerEvents="none" style={styles.glowOne} />
        <View pointerEvents="none" style={styles.glowTwo} />
        <View style={styles.loginContent}>
          <View style={styles.brandMark}><Text style={styles.brandK}>NK</Text></View>
          <Text style={styles.brand}>NearKart <Text style={styles.brandAccent}>Admin</Text></Text>
          <Text style={styles.subBrand}>YOUR STORE NETWORK, UNDER CONTROL</Text>
          <View style={styles.panel}>
            <View style={styles.secureTag}><Text style={styles.secureTagText}>SECURE ADMIN PORTAL</Text></View>
            <Text style={styles.panelTitle}>Welcome back</Text>
            <Text style={styles.panelSub}>Sign in to manage shops, subscriptions and the master product catalogue.</Text>
            <Text style={styles.label}>EMAIL ADDRESS</Text>
            <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="Admin email" placeholderTextColor="#94a3b8" />
            <Text style={styles.label}>PASSWORD</Text>
            <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholder="Enter password" placeholderTextColor="#94a3b8" />
            <TouchableOpacity style={[styles.primaryBtn, loading && styles.primaryDisabled]} onPress={login} disabled={loading}>
              {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>SIGN IN  ›</Text>}
            </TouchableOpacity>
            <Text style={styles.hint}>Authorized NearKart administrators only.</Text>
          </View>
          <Text style={styles.footerNote}>NEARKART  •  ADMIN CONSOLE</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="light-content" backgroundColor="#102b58" />
      <View style={styles.header}>
        <View style={styles.headerBrandRow}>
          <View style={styles.headerMark}><Text style={styles.headerMarkText}>NK</Text></View>
          <View><Text style={styles.headerEyebrow}>CONTROL CENTER</Text><Text style={styles.headerTitle}>NearKart Admin</Text><Text style={styles.headerSub}>Shop, subscriptions & master catalogue</Text></View>
        </View>
        <TouchableOpacity onPress={logout} style={styles.logoutBtn}><Text style={styles.logoutText}>↗  Logout</Text></TouchableOpacity>
      </View>
      <ScrollView horizontal style={styles.tabBarViewport} showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabBarScroll}>
        <TouchableOpacity onPress={() => setActiveTab('shops')} style={[styles.tabButton, { width: Math.max(88, Math.min(116, windowWidth / 5.35)) }, activeTab === 'shops' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'shops' && styles.tabTextActive]}>🏪  Shops</Text>
          <Text style={[styles.tabHint, activeTab === 'shops' && styles.tabHintActive]}>Management</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => setActiveTab('payments')} style={[styles.tabButton, activeTab === 'payments' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'payments' && styles.tabTextActive]}>₹  Payments</Text>
          <Text style={[styles.tabHint, activeTab === 'payments' && styles.tabHintActive]}>Requests</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setActiveTab('catalogue'); loadMasterProducts(); }} style={[styles.tabButton, activeTab === 'catalogue' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'catalogue' && styles.tabTextActive]}>▦  Products</Text>
          <Text style={[styles.tabHint, activeTab === 'catalogue' && styles.tabHintActive]}>Catalogue</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setActiveTab('categories'); loadShopCategories(); loadCategories(); loadCategoryUnits(); }} style={[styles.tabButton, activeTab === 'categories' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'categories' && styles.tabTextActive]}>☷  Shopping Cats</Text>
          <Text style={[styles.tabHint, activeTab === 'categories' && styles.tabHintActive]}>Manage</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setActiveTab('homecats'); loadHomeCategories(); }} style={[styles.tabButton, activeTab === 'homecats' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'homecats' && styles.tabTextActive]}>⌂  Home Cats</Text>
          <Text style={[styles.tabHint, activeTab === 'homecats' && styles.tabHintActive]}>Manage</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setActiveTab('designstudio'); loadHomeDesigns(); }} style={[styles.tabButton, activeTab === 'designstudio' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'designstudio' && styles.tabTextActive]}>✦ UI Design</Text>
          <Text style={[styles.tabHint, activeTab === 'designstudio' && styles.tabHintActive]}>Home Builder</Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={() => { setActiveTab('variants'); loadCategories(); loadVariantTemplates(); }} style={[styles.tabButton, activeTab === 'variants' && styles.tabActive]}>
          <Text style={[styles.tabText, activeTab === 'variants' && styles.tabTextActive]}>◇ Variants</Text>
          <Text style={[styles.tabHint, activeTab === 'variants' && styles.tabHintActive]}>Options</Text>
        </TouchableOpacity>
      </ScrollView>
      {activeTab === 'designstudio' ? (
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={homeDesignLoading} onRefresh={() => loadHomeDesigns()} />}>
          <View style={styles.card}>
            <Text style={styles.shopName}>NearKart App UI Studio</Text>
            <Text style={styles.owner}>Pehle connected screens: Buyer Home aur Seller Dashboard. Baaki screens ko unke actual renderer controls wire hone ke baad hi yahan enable kiya jayega—koi fake setting nahi.</Text>
            <Text style={styles.label}>APP</Text>
            <View style={{ flexDirection: 'row', gap: 8, marginBottom: 12 }}>
              {['buyer','seller'].map((target) => <TouchableOpacity key={target} onPress={() => { setUiTarget(target); setHomeDesignId(null); setHomeDesigns([]); }} style={{ flex: 1, padding: 11, borderRadius: 10, backgroundColor: uiTarget === target ? '#087f70' : '#edf2f7' }}><Text style={{ textAlign: 'center', fontWeight: '900', color: uiTarget === target ? '#fff' : '#52647c' }}>{target.toUpperCase()}</Text></TouchableOpacity>)}
            </View>
            <Text style={styles.label}>SCREEN</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 12 }}>
              {(uiTarget === 'buyer' ? [
                ['home','Home']
              ] : [
                ['dashboard','Dashboard']
              ]).map(([key,label]) => <TouchableOpacity key={key} onPress={() => { setUiScreenKey(key); setHomeDesignId(null); setHomeDesigns([]); }} style={{ paddingHorizontal: 10, paddingVertical: 8, borderRadius: 18, backgroundColor: uiScreenKey === key ? '#087f70' : '#edf2f7' }}><Text style={{ fontSize: 10, fontWeight: '800', color: uiScreenKey === key ? '#fff' : '#52647c' }}>{label}</Text></TouchableOpacity>)}
            </View>
            <TouchableOpacity onPress={startNewHomeDesign} style={[styles.outlineBtn,{alignSelf:'flex-start'}]}><Text style={styles.outlineText}>＋ New design</Text></TouchableOpacity>
            <Text style={styles.label}>DESIGN NAME</Text>
            <TextInput style={styles.input} value={homeDesignName} onChangeText={setHomeDesignName} placeholder="Buyer Home Design" />
            <Text style={styles.label}>SCREEN DESIGN CONFIG (JSON)</Text>
            <TextInput style={[styles.input,{minHeight:300,textAlignVertical:'top',fontFamily:Platform.OS==='ios'?'Menlo':'monospace',fontSize:11}]} multiline autoCapitalize="none" value={homeDesignConfig} onChangeText={setHomeDesignConfig} placeholder='{"schema_version":1,"sections":[]}' />
            <Text style={styles.owner}>Page tokens aur sections ka config. Sirf woh controls runtime mein apply honge jo selected screen ke renderer mein implemented hon.</Text>
            <TouchableOpacity style={[styles.primaryBtn,homeDesignSaving&&styles.primaryDisabled]} onPress={saveHomeDesign} disabled={homeDesignSaving}>
              {homeDesignSaving?<ActivityIndicator color="#fff"/>:<Text style={styles.primaryText}>SAVE DRAFT</Text>}
            </TouchableOpacity>
            <TouchableOpacity style={[styles.approveBtn,{marginTop:10,opacity:homeDesignSaving?0.6:1}]} onPress={publishHomeDesign} disabled={homeDesignSaving}>
              <Text style={styles.actionText}>PUBLISH TO SELECTED SCREEN</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.card}>
            <View style={styles.cardTop}><Text style={styles.shopName}>Saved Screen Designs</Text><Text style={styles.pending}>{homeDesigns.length} DESIGNS</Text></View>
            {homeDesignLoading?<ActivityIndicator style={{margin:18}} color="#087f70"/>:homeDesigns.map(item=>(
              <View key={item.id} style={{paddingVertical:12,borderBottomWidth:1,borderBottomColor:'#edf1f6'}}>
                <View style={styles.cardTop}>
                  <Text style={styles.owner}>{item.app_target?.toUpperCase()} / {item.screen_key} · {item.name} · v{item.version}</Text>
                  <Text style={[styles.pending,{backgroundColor:item.status==='published'?'#e4f7f2':'#edf1f6',color:item.status==='published'?'#087f70':'#60738b'}]}>{item.status.toUpperCase()}</Text>
                </View>
                <Text style={styles.owner}>{(item.config?.sections||[]).length} sections · Updated {dateText(item.updated_at)}</Text>
                <View style={styles.actions}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={()=>{setHomeDesignId(item.status==='published'?null:item.id);setHomeDesignName(item.name);setHomeDesignConfig(JSON.stringify(item.config||{},null,2));}}><Text style={styles.cancelText}>Edit</Text></TouchableOpacity>
                  {item.status==='published'?<TouchableOpacity style={styles.outlineBtn} onPress={async()=>{try{const s=await getValidAdminSession(session);await request('/rest/v1/app_ui_designs?id=eq.'+encodeURIComponent(item.id),'PATCH',{status:'draft',updated_by:s.user.id},s.access_token);await loadHomeDesigns(s);}catch(e){Alert.alert('Unpublish nahi hua',e.message);}}}><Text style={styles.outlineText}>Unpublish</Text></TouchableOpacity>:null}
                  <TouchableOpacity style={styles.rejectBtn} onPress={()=>deleteHomeDesign(item)}><Text style={styles.actionText}>Delete</Text></TouchableOpacity>
                </View>
              </View>
            ))}
            {!homeDesignLoading&&!homeDesigns.length?<Text style={styles.emptyText}>Abhi koi design save nahi hua.</Text>:null}
          </View>
        </ScrollView>
      ) : activeTab === 'variants' ? (
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={variantTemplatesLoading} onRefresh={() => loadVariantTemplates()} />}>
          <View style={[styles.card, cardResponsiveStyle]}>
            <Text style={styles.shopName}>Category-wise Product Variant Options</Text>
            <Text style={styles.owner}>Seller ko selected category ke hisaab se ye options dikhaye jayenge. JSON format: [{'{'}"name":"Size","values":["S","M","L"]{'}'}]</Text>
            <Text style={styles.label}>SELECT CATEGORY</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {activeCategories.map(cat => <TouchableOpacity key={cat} onPress={() => { setVariantCategory(cat); setEditingVariantTemplate(null); setVariantProductType('General'); setVariantOptionsText('[{"name":"Size","values":["S","M","L","XL"]}]'); }} style={{ paddingHorizontal: 11, paddingVertical: 9, borderRadius: 18, backgroundColor: variantCategory === cat ? '#087f70' : '#edf2f7' }}><Text style={{ color: variantCategory === cat ? '#fff' : '#52647c', fontWeight: '800', fontSize: 11 }}>{cat}</Text></TouchableOpacity>)}
            </View>
            <Text style={styles.label}>PRODUCT TYPE / MODEL (e.g. Mobile, TV, Laptop)</Text>
            <TextInput style={styles.input} value={variantProductType} onChangeText={setVariantProductType} placeholder="General / Mobile / TV / Laptop" placeholderTextColor="#94a3b8" />
            <Text style={styles.label}>OPTIONS / VALUES (JSON)</Text>
            <TextInput style={[styles.input, { minHeight: 170, textAlignVertical: 'top' }]} multiline value={variantOptionsText} onChangeText={setVariantOptionsText} autoCapitalize="none" placeholder='[{"name":"Storage","values":["64GB","128GB"]}]' />
            <TouchableOpacity style={[styles.primaryBtn, variantTemplateSaving && styles.primaryDisabled]} onPress={saveVariantTemplate} disabled={variantTemplateSaving || !variantCategory}>
              {variantTemplateSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>SAVE CATEGORY OPTIONS</Text>}
            </TouchableOpacity>
            <Text style={[styles.owner, { marginTop: 8 }]}>Examples: Electronics → RAM, Storage, Colour. Fashion → Size, Colour. Shoes → UK Size. Grocery → Pack Size, Weight, Unit.</Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.shopName}>Saved Category Templates</Text>
            {variantTemplates.map(item => <View key={item.id} style={{ paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#edf1f6' }}>
              <View style={styles.cardTop}><Text style={styles.owner}>{item.category_name} · {item.product_type || 'General'}</Text><TouchableOpacity onPress={() => { setVariantCategory(item.category_name); setVariantProductType(item.product_type || 'General'); setEditingVariantTemplate(item.id); setVariantOptionsText(JSON.stringify(item.options || [], null, 2)); }}><Text style={{ color: '#087f70', fontWeight: '900' }}>Edit</Text></TouchableOpacity></View>
              <Text style={styles.owner}>{(item.options || []).map(x => x.name + ': ' + (x.values || []).join(', ')).join('  •  ')}</Text>
            </View>)}
            {!variantTemplates.length && !variantTemplatesLoading && <Text style={styles.emptyText}>Abhi koi template save nahi hua.</Text>}
          </View>
        </ScrollView>
      ) : activeTab === 'homecats' ? (
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={homeCategoriesLoading} onRefresh={() => loadHomeCategories()} />}>
          <View style={styles.card}>
            <Text style={styles.shopName}>{editingHomeCategoryId ? 'Edit Home Category' : 'Add Home Category'}</Text>
            <Text style={styles.owner}>Ye categories sirf Home screen ke horizontal row mein dikhengi. Shopping Categories isse alag rahengi.</Text>
            <Text style={styles.label}>CATEGORY NAME</Text>
            <TextInput style={styles.input} value={homeCategoryName} onChangeText={setHomeCategoryName} placeholder="e.g. Grocery, Dairy, Sabzi" placeholderTextColor="#94a3b8" maxLength={60} />
            <Text style={styles.label}>WHITE OUTLINE ICON NAME (IONICONS)</Text>
            <TextInput style={styles.input} value={homeCategoryIcon} onChangeText={setHomeCategoryIcon} placeholder="basket-outline" placeholderTextColor="#94a3b8" autoCapitalize="none" />
            <Text style={styles.owner}>Examples: basket-outline, water-outline, leaf-outline, fish-outline, shirt-outline, book-outline.</Text>
            <Text style={styles.label}>SORT ORDER (LOW NUMBER FIRST)</Text>
            <TextInput style={styles.input} value={homeCategoryOrder} onChangeText={setHomeCategoryOrder} keyboardType="number-pad" placeholder="10" placeholderTextColor="#94a3b8" />
            <Text style={styles.label}>CATEGORY IMAGE (OPTIONAL)</Text>
            <TouchableOpacity onPress={() => pickCategoryAsset(setHomeCategoryPhoto, [1, 1])} style={{ minHeight: 105, borderWidth: 1, borderStyle: 'dashed', borderColor: '#9aabbf', borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafd', overflow: 'hidden' }}>
              {homeCategoryPhoto?.uri ? <Image source={{ uri: homeCategoryPhoto.uri }} style={{ width: 92, height: 92, borderRadius: 46 }} /> : <Text style={{ color: '#b7c9df', fontWeight: '800' }}>＋ Select image (or leave blank for outline icon)</Text>}
            </TouchableOpacity>
            {homeCategoryPhoto?.uri ? <TouchableOpacity onPress={() => setHomeCategoryPhoto({ remove: true, uri: null, dataUri: null })} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><Text style={{ color: '#b42332', fontWeight: '900', fontSize: 11 }}>✕ Remove current photo</Text></TouchableOpacity> : null}
            <TouchableOpacity style={[styles.primaryBtn, homeCategorySaving && styles.primaryDisabled]} onPress={saveHomeCategory} disabled={homeCategorySaving}>
              {homeCategorySaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{editingHomeCategoryId ? 'UPDATE HOME CATEGORY' : 'ADD HOME CATEGORY'}</Text>}
            </TouchableOpacity>
            {editingHomeCategoryId ? <TouchableOpacity style={[styles.cancelBtn, { marginTop: 10 }]} onPress={() => { setEditingHomeCategoryId(null); setHomeCategoryName(''); setHomeCategoryIcon('basket-outline'); setHomeCategoryOrder(String((homeCategories.length + 1) * 10)); setHomeCategoryPhoto(null); }}><Text style={styles.cancelText}>Cancel edit</Text></TouchableOpacity> : null}
          </View>
          <View style={styles.card}>
            <View style={styles.cardTop}><Text style={styles.shopName}>Home Screen Categories</Text><Text style={styles.pending}>{homeCategories.filter(x => x.is_active).length} ACTIVE</Text></View>
            {homeCategoriesLoading ? <ActivityIndicator style={{ margin: 20 }} color="#087f70" /> : homeCategories.map((item) => (
              <View key={item.id} style={{ paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#edf1f6', flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                {item.image_url ? <Image source={{ uri: item.image_url }} style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#173b65' }} /> : <View style={{ width: 42, height: 42, borderRadius: 21, backgroundColor: '#173b65', alignItems: 'center', justifyContent: 'center' }}><Text style={{ color: '#fff', fontSize: 10 }}>ICON</Text></View>}
                <View style={{ flex: 1 }}><Text style={{ fontSize: 13, fontWeight: '900', color: item.is_active ? '#172b4d' : '#9aa6b5' }}>{item.sort_order}. {item.name}</Text><Text style={{ fontSize: 10, color: item.is_active ? '#087f70' : '#9aa6b5', marginTop: 3 }}>{item.icon_name || 'storefront-outline'} · {item.is_active ? 'ACTIVE' : 'HIDDEN'}</Text></View>
                <TouchableOpacity onPress={() => { setEditingHomeCategoryId(item.id); setHomeCategoryName(item.name); setHomeCategoryIcon(item.icon_name || 'storefront-outline'); setHomeCategoryOrder(String(item.sort_order || 0)); setHomeCategoryPhoto(item.image_url ? { uri: item.image_url, dataUri: null } : null); }} style={{ backgroundColor: '#e7f8f3', borderWidth: 1, borderColor: '#bfe8dc', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 }}><Text style={{ color: '#087f70', fontWeight: '900', fontSize: 10 }}>Edit</Text></TouchableOpacity>
                <TouchableOpacity onPress={() => toggleHomeCategoryActive(item)} style={{ backgroundColor: item.is_active ? '#fff0f0' : '#edf5ff', borderWidth: 1, borderColor: item.is_active ? '#f4cccc' : '#d5e4f5', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 }}><Text style={{ color: item.is_active ? '#b42332' : '#2563a6', fontWeight: '900', fontSize: 10 }}>{item.is_active ? 'Hide' : 'Show'}</Text></TouchableOpacity>
              </View>
            ))}
            {!homeCategoriesLoading && !homeCategories.length ? <Text style={styles.emptyText}>Abhi Home categories add nahi hui.</Text> : null}
          </View>
        </ScrollView>
      ) : activeTab === 'categories' ? (
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={categoriesLoading} onRefresh={() => { loadShopCategories(); loadCategories(); }} />}>
          <View style={styles.card}>
            <Text style={styles.shopName}>{editingShopCategoryId ? 'Edit Shop Category' : 'Add Shop Category'}</Text>
            <Text style={styles.owner}>Top-level shop types such as Grocery, Beauty, Chicken, Electronics.</Text>
            <Text style={styles.label}>SHOP CATEGORY NAME</Text>
            <TextInput style={styles.input} value={shopCategoryName} onChangeText={setShopCategoryName} placeholder="e.g. Grocery, Beauty, Electronics" placeholderTextColor="#94a3b8" maxLength={60} />
            <Text style={styles.label}>DISPLAY ORDER</Text>
            <TextInput style={styles.input} value={shopCategoryOrder} onChangeText={setShopCategoryOrder} keyboardType="number-pad" placeholder="10" placeholderTextColor="#94a3b8" />
            <TouchableOpacity style={[styles.primaryBtn, shopCategorySaving && styles.primaryDisabled]} onPress={saveShopCategory} disabled={shopCategorySaving}>
              {shopCategorySaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{editingShopCategoryId ? 'UPDATE SHOP CATEGORY' : 'ADD SHOP CATEGORY'}</Text>}
            </TouchableOpacity>
            {editingShopCategoryId ? <TouchableOpacity style={[styles.cancelBtn, { marginTop: 8 }]} onPress={() => { setEditingShopCategoryId(null); setShopCategoryName(''); }}><Text style={styles.cancelText}>Cancel edit</Text></TouchableOpacity> : null}
          </View>
          <View style={styles.card}>
            <Text style={styles.shopName}>Manage Shop Categories</Text>
            {shopCategories.map(item => <View key={item.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#edf1f6' }}>
              <View style={{ flex: 1 }}><Text style={{ color: item.is_active ? '#172b4d' : '#9aa6b5', fontWeight: '900' }}>{item.name}</Text><Text style={{ color: '#64748b', fontSize: 10 }}>Order {item.sort_order} · {item.is_active ? 'ACTIVE' : 'INACTIVE'}</Text></View>
              <TouchableOpacity onPress={() => { setEditingShopCategoryId(item.id); setShopCategoryName(item.name); setShopCategoryOrder(String(item.sort_order || 0)); }} style={{ backgroundColor: '#e7f8f3', borderRadius: 9, padding: 8 }}><Text style={{ color: '#087f70', fontWeight: '900', fontSize: 10 }}>Edit</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => toggleShopCategoryActive(item)} style={{ backgroundColor: item.is_active ? '#fff0f0' : '#edf5ff', borderRadius: 9, padding: 8 }}><Text style={{ color: item.is_active ? '#b42332' : '#2563a6', fontWeight: '900', fontSize: 10 }}>{item.is_active ? 'Deactivate' : 'Restore'}</Text></TouchableOpacity>
            </View>)}
          </View>
          <View style={styles.card}>
            <Text style={styles.shopName}>{editingCategoryId ? 'Edit Product Category' : 'Add Product Category'}</Text>
            <Text style={styles.owner}>Category management sirf NearKart Admin ke liye hai. Buyer aur Seller yahan changes nahi kar sakte.</Text>
            <Text style={styles.label}>PARENT SHOP CATEGORY</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginBottom: 10 }}>
              {shopCategories.filter(x => x.is_active || x.id === selectedShopCategoryId).map(item => <TouchableOpacity key={item.id} onPress={() => setSelectedShopCategoryId(item.id)} style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 18, backgroundColor: selectedShopCategoryId === item.id ? '#087f70' : '#edf2f7', borderWidth: 1, borderColor: selectedShopCategoryId === item.id ? '#087f70' : '#dce5ef' }}><Text style={{ color: selectedShopCategoryId === item.id ? '#fff' : '#52647c', fontWeight: '800', fontSize: 11 }}>{item.name}</Text></TouchableOpacity>)}
            </View>
            <Text style={styles.label}>PRODUCT CATEGORY NAME</Text>
            <TextInput style={styles.input} value={categoryName} onChangeText={(value) => { setCategoryName(value); if (!categoryIconManual) setCategoryIcon(categoryIconForName(value)); }} placeholder="e.g. Baby Products, Pet Care" placeholderTextColor="#94a3b8" maxLength={60} />
            <Text style={styles.label}>DISPLAY ORDER (LOW NUMBER FIRST)</Text>
            <TextInput style={styles.input} value={categoryOrder} onChangeText={setCategoryOrder} keyboardType="number-pad" placeholder="10" placeholderTextColor="#94a3b8" />
            <Text style={styles.label}>AUTOMATIC CATEGORY ICON</Text>
            <View style={{ minHeight: 92, borderWidth: 1, borderColor: '#cbd8e6', borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f1f7fc', padding: 12 }}>
              <Text style={{ fontSize: 34 }}>{categoryIconEmoji(categoryIconManual ? categoryIcon : categoryIconForName(categoryName))}</Text>
              <Text style={{ color: '#087f70', fontWeight: '900', marginTop: 5 }}>{categoryIconManual ? 'Custom icon selected' : 'Automatic suggestion'}</Text>
              <Text style={{ color: '#64748b', fontSize: 11, marginTop: 3, textAlign: 'center' }}>{categoryIconManual ? categoryIcon : categoryIconForName(categoryName)}</Text>
            </View>
            <Text style={styles.label}>CHANGE ICON (OPTIONAL)</Text>
            <Text style={{ color: '#64748b', fontSize: 11, marginBottom: 8 }}>Automatic icon galat lage toh neeche se sahi icon choose karo.</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {CATEGORY_ICON_OPTIONS.map((icon) => {
                const selected = (categoryIconManual ? categoryIcon : categoryIconForName(categoryName)) === icon;
                return <TouchableOpacity key={icon} onPress={() => { setCategoryIcon(icon); setCategoryIconManual(true); }} style={{ width: 52, height: 48, borderRadius: 10, borderWidth: selected ? 2 : 1, borderColor: selected ? '#087f70' : '#cbd8e6', backgroundColor: selected ? '#dff7f0' : '#f8fafc', alignItems: 'center', justifyContent: 'center' }}>
                  <Text style={{ fontSize: 21 }}>{categoryIconEmoji(icon)}</Text>
                </TouchableOpacity>;
              })}
            </View>
            {categoryIconManual ? <TouchableOpacity onPress={() => { setCategoryIcon(categoryIconForName(categoryName)); setCategoryIconManual(false); }} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><Text style={{ color: '#087f70', fontWeight: '800', fontSize: 12 }}>Reset to automatic icon</Text></TouchableOpacity> : null}
            <Text style={styles.label}>CUSTOM CATEGORY ICON IMAGE (OPTIONAL)</Text>
            <Text style={styles.owner}>Gallery se apna icon/photo upload karo. Upload hone par Buyer aur Seller category icon mein ye image use hogi.</Text>
            <TouchableOpacity onPress={() => pickCategoryAsset(setCategoryPhoto, [1, 1])} style={{ minHeight: 92, borderWidth: 1, borderStyle: 'dashed', borderColor: '#9aabbf', borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafd', overflow: 'hidden' }}>
              {categoryPhoto?.uri ? <View style={{ alignItems: 'center' }}><Image source={{ uri: categoryPhoto.uri }} style={{ width: 78, height: 78, borderRadius: 18 }} /><Text style={{ color: '#087f70', fontWeight: '800', fontSize: 10, marginTop: 4 }}>Preview · Tap to replace</Text></View> : <Text style={{ color: '#52647c', fontWeight: '800' }}>＋ Upload custom category icon</Text>}
            </TouchableOpacity>
            {categoryPhoto?.uri ? <TouchableOpacity onPress={() => setCategoryPhoto({ remove: true, uri: null, dataUri: null })} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><Text style={{ color: '#b42332', fontWeight: '900', fontSize: 11 }}>✕ Remove current photo</Text></TouchableOpacity> : null}
            <Text style={styles.label}>CATEGORY UNITS (MULTIPLE SELECT)</Text>
            <Text style={styles.owner}>Ek unit ko kai categories mein select kar sakte ho. Nayi unit yahin add karo.</Text>
            {unitsLoading ? <ActivityIndicator color="#087f70" style={{ margin: 10 }} /> : <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {productUnits.map(unit => {
                const selected = selectedCategoryUnitIds.includes(unit.id);
                return <TouchableOpacity key={unit.id} onPress={() => setSelectedCategoryUnitIds(prev => selected ? prev.filter(id => id !== unit.id) : [...prev, unit.id])} style={{ paddingHorizontal: 12, paddingVertical: 9, borderRadius: 18, borderWidth: 1, borderColor: selected ? '#087f70' : '#dce5ef', backgroundColor: selected ? '#087f70' : '#edf2f7', opacity: unit.is_active ? 1 : 0.45 }}>
                  <Text style={{ color: selected ? '#fff' : '#52647c', fontSize: 11, fontWeight: '800' }}>{selected ? '✓ ' : ''}{unit.name}</Text>
                </TouchableOpacity>;
              })}
            </View>}
            <View style={{ flexDirection: 'row', gap: 8, marginTop: 9 }}>
              <TextInput style={[styles.input, { flex: 1, marginBottom: 0 }]} value={newUnitName} onChangeText={setNewUnitName} placeholder="e.g. quintal, bottle, strip" placeholderTextColor="#94a3b8" maxLength={30} />
              <TextInput style={[styles.input, { width: 64, marginBottom: 0, textAlign: 'center' }]} value={unitSortOrder} onChangeText={setUnitSortOrder} keyboardType="number-pad" placeholder="Order" placeholderTextColor="#94a3b8" />
              <TouchableOpacity onPress={addProductUnit} disabled={unitSaving} style={{ backgroundColor: '#e7f8f3', borderRadius: 11, paddingHorizontal: 13, justifyContent: 'center', borderWidth: 1, borderColor: '#bfe8dc' }}>
                {unitSaving ? <ActivityIndicator color="#087f70" /> : <Text style={{ color: '#087f70', fontWeight: '900' }}>{editingProductUnitId ? 'Update' : '＋ Add'}</Text>}
              </TouchableOpacity>
            </View>
            {editingProductUnitId ? <TouchableOpacity onPress={() => { setEditingProductUnitId(null); setNewUnitName(''); setUnitSortOrder(String((productUnits.length + 1) * 10)); }} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><Text style={{ color: '#64748b', fontWeight: '800', fontSize: 11 }}>Cancel unit edit</Text></TouchableOpacity> : null}
            <View style={{ marginTop: 16, borderTopWidth: 1, borderTopColor: '#edf1f6', paddingTop: 12 }}>
              <View style={styles.cardTop}><Text style={styles.owner}>UNIT MANAGEMENT</Text><Text style={styles.pending}>{productUnits.filter(x => x.is_active).length} ACTIVE</Text></View>
              {productUnits.map(unit => (
                <View key={'unit-' + unit.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#edf1f6', gap: 7 }}>
                  <View style={{ flex: 1 }}>
                    <Text style={{ color: unit.is_active ? '#172b4d' : '#9aa6b5', fontSize: 12, fontWeight: '900' }}>{unit.name}</Text>
                    <Text style={{ color: '#8291a5', fontSize: 10, marginTop: 2 }}>Order {unit.sort_order} · {unit.is_active ? 'ACTIVE' : 'INACTIVE'}</Text>
                  </View>
                  <TouchableOpacity onPress={() => startEditProductUnit(unit)} style={{ backgroundColor: '#e7f8f3', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 }}><Text style={{ color: '#087f70', fontWeight: '900', fontSize: 10 }}>Edit</Text></TouchableOpacity>
                  <TouchableOpacity onPress={() => toggleProductUnitActive(unit)} disabled={unitSaving} style={{ backgroundColor: unit.is_active ? '#fff0f0' : '#edf5ff', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 8 }}><Text style={{ color: unit.is_active ? '#b42332' : '#2563a6', fontWeight: '900', fontSize: 10 }}>{unit.is_active ? 'Deactivate' : 'Restore'}</Text></TouchableOpacity>
                </View>
              ))}
            </View>
            <TouchableOpacity style={[styles.primaryBtn, categorySaving && styles.primaryDisabled]} onPress={saveCategory} disabled={categorySaving}>
              {categorySaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{editingCategoryId ? 'UPDATE CATEGORY' : 'ADD CATEGORY'}</Text>}
            </TouchableOpacity>
            {editingCategoryId ? <TouchableOpacity style={[styles.cancelBtn, { marginTop: 10 }]} onPress={() => { setEditingCategoryId(null); setCategoryName(''); setCategoryOrder(String((productCategories.length + 1) * 10)); setCategoryIcon('apps-outline'); setCategoryIconManual(false); setCategoryPhoto(null); setSelectedCategoryUnitIds([]); }} disabled={categorySaving}><Text style={styles.cancelText}>Cancel edit</Text></TouchableOpacity> : null}
          </View>
          <View style={styles.card}>
            <View style={styles.cardTop}>
              <Text style={styles.shopName}>All Categories</Text>
              <Text style={styles.pending}>{activeCategories.length} ACTIVE</Text>
            </View>
            {categoriesLoading ? <ActivityIndicator style={{ margin: 20 }} color="#087f70" /> : productCategories.map((item) => (
              <View key={item.id} style={{ paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#edf1f6', flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                {item.image_url ? <Image source={{ uri: item.image_url }} style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: '#173b65' }} /> : <View style={{ width: 42, height: 42, borderRadius: 10, backgroundColor: '#173b65', alignItems: 'center', justifyContent: 'center' }}><Text style={{ fontSize: 21 }}>{categoryIconEmoji(item.icon_name || categoryIconForName(item.name))}</Text></View>}
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 13, fontWeight: '900', color: item.is_active ? '#172b4d' : '#9aa6b5' }}>{item.name}</Text>
                  <Text style={{ fontSize: 10, color: item.is_active ? '#087f70' : '#9aa6b5', marginTop: 3 }}>{shopCategories.find(x => x.id === item.shop_category_id)?.name || 'Unassigned'} · {item.icon_name || categoryIconForName(item.name)} · {(categoryUnitMap[item.id] || []).length} UNITS · {item.is_active ? 'ACTIVE' : 'REMOVED'}</Text>
                </View>
                <TouchableOpacity onPress={() => { setEditingCategoryId(item.id); setSelectedShopCategoryId(item.shop_category_id || ''); setCategoryName(item.name); setCategoryOrder(String(item.sort_order || 0)); setCategoryIcon(item.icon_name || categoryIconForName(item.name)); setCategoryIconManual(!!item.icon_name && item.icon_name !== categoryIconForName(item.name)); setCategoryPhoto(item.image_url ? { uri: item.image_url, dataUri: null } : null); setSelectedCategoryUnitIds(categoryUnitMap[item.id] || []); }} style={{ backgroundColor: '#e7f8f3', borderWidth: 1, borderColor: '#bfe8dc', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 }}>
                  <Text style={{ color: '#087f70', fontWeight: '900', fontSize: 10 }}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => toggleCategoryActive(item)} style={{ backgroundColor: item.is_active ? '#fff0f0' : '#edf5ff', borderWidth: 1, borderColor: item.is_active ? '#f4cccc' : '#d5e4f5', borderRadius: 9, paddingHorizontal: 10, paddingVertical: 8 }}>
                  <Text style={{ color: item.is_active ? '#b42332' : '#2563a6', fontWeight: '900', fontSize: 10 }}>{item.is_active ? 'Remove' : 'Restore'}</Text>
                </TouchableOpacity>
              </View>
            ))}
            {!categoriesLoading && productCategories.length === 0 ? <Text style={styles.emptyText}>Abhi categories load nahi hui.</Text> : null}
          </View>
        </ScrollView>
      ) : activeTab === 'catalogue' ? (
        <ScrollView contentContainerStyle={styles.list} keyboardShouldPersistTaps="handled" refreshControl={<RefreshControl refreshing={masterLoading} onRefresh={() => loadMasterProducts()} />}>
          <View style={styles.card}>
            <Text style={styles.shopName}>{editingMasterId ? 'Edit Master Product' : 'Add Master Product'}</Text>
            <Text style={styles.owner}>Yahan add kiya product sabhi sellers ke catalogue mein available hoga.</Text>
            <Text style={styles.label}>PRODUCT NAME</Text>
            <TextInput style={styles.input} value={masterName} onChangeText={(v) => { setMasterName(v); const suggested = detectProductCategory(v); if (suggested && activeCategories.includes(suggested)) setMasterCategory(suggested); }} placeholder="Enter product name" placeholderTextColor="#94a3b8" maxLength={120} />
            <Text style={styles.label}>BRAND NAME (OPTIONAL)</Text>
            <TextInput style={styles.input} value={masterBrand} onChangeText={setMasterBrand} placeholder="e.g. Amul, Parle, Tata" placeholderTextColor="#94a3b8" maxLength={120} />
            <Text style={styles.owner}>Brand name optional hai. Nahi pata ho toh blank chhod sakte hain.</Text>
            <Text style={styles.label}>SELECT CATEGORY</Text>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 7 }}>
              {activeCategories.map((cat) => (
                <TouchableOpacity key={cat} onPress={() => setMasterCategory(cat)} style={{ paddingHorizontal: 11, paddingVertical: 9, borderRadius: 20, backgroundColor: masterCategory === cat ? '#087f70' : '#edf2f7', borderWidth: 1, borderColor: masterCategory === cat ? '#087f70' : '#dce5ef', marginBottom: 2 }}>
                  <Text style={{ fontSize: 11, fontWeight: '800', color: masterCategory === cat ? '#fff' : '#52647c' }}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={styles.label}>PRODUCT PHOTO</Text>
            <TouchableOpacity onPress={pickMasterPhoto} style={{ borderWidth: 1, borderStyle: 'dashed', borderColor: '#9aabbf', borderRadius: 14, minHeight: 145, alignItems: 'center', justifyContent: 'center', backgroundColor: '#f8fafd', overflow: 'hidden' }}>
              {masterPhoto?.uri ? <Image source={{ uri: masterPhoto.uri }} style={{ width: 132, height: 132, borderRadius: 12 }} resizeMode="cover" /> : <Text style={{ color: '#52647c', fontWeight: '800' }}>＋  Select product photo</Text>}
            </TouchableOpacity>
            {masterPhoto?.uri ? <TouchableOpacity onPress={() => setMasterPhoto({ remove: true, uri: null, dataUri: null })} style={{ alignSelf: 'flex-start', paddingVertical: 8 }}><Text style={{ color: '#b42332', fontWeight: '900', fontSize: 11 }}>✕ Remove current product photo</Text></TouchableOpacity> : null}
            <TouchableOpacity style={[styles.primaryBtn, masterSaving && styles.primaryDisabled]} onPress={saveMasterProduct} disabled={masterSaving}>
              {masterSaving ? <ActivityIndicator color="#fff" /> : <Text style={styles.primaryText}>{editingMasterId ? 'UPDATE MASTER PRODUCT' : 'SAVE MASTER PRODUCT'}</Text>}
            </TouchableOpacity>
            {editingMasterId ? <TouchableOpacity style={[styles.cancelBtn, { marginTop: 10 }]} onPress={cancelEditMasterProduct} disabled={masterSaving}><Text style={styles.cancelText}>Cancel edit</Text></TouchableOpacity> : null}
          </View>
          <View style={[styles.card, { paddingBottom: 10 }]}>
            <View style={styles.cardTop}>
              <Text style={styles.shopName}>Master Catalogue</Text>
              <Text style={styles.pending}>{masterProducts.length} PRODUCTS</Text>
            </View>
            <TextInput style={[styles.input, { marginTop: 14 }]} value={masterSearch} onChangeText={setMasterSearch} placeholder="Search product name..." placeholderTextColor="#94a3b8" />
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: 12, marginBottom: 5 }}>
              <TouchableOpacity onPress={() => setMasterFilter('All')} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: masterFilter === 'All' ? '#087f70' : '#edf2f7', marginRight: 7 }}>
                <Text style={{ fontSize: 10, fontWeight: '800', color: masterFilter === 'All' ? '#fff' : '#52647c' }}>All</Text>
              </TouchableOpacity>
              {activeCategories.map(cat => (
                <TouchableOpacity key={cat} onPress={() => setMasterFilter(cat)} style={{ paddingHorizontal: 12, paddingVertical: 8, borderRadius: 18, backgroundColor: masterFilter === cat ? '#087f70' : '#edf2f7', marginRight: 7 }}>
                  <Text style={{ fontSize: 10, fontWeight: '800', color: masterFilter === cat ? '#fff' : '#52647c' }}>{cat}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            {masterLoading ? <ActivityIndicator style={{ margin: 20 }} color="#087f70" /> : masterProducts.filter(p => (masterFilter === 'All' || p.category === masterFilter) && (p.name + ' ' + p.category).toLowerCase().includes(masterSearch.trim().toLowerCase())).map((p) => (
              <View key={p.id} style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: 11, borderBottomWidth: 1, borderBottomColor: '#edf1f6' }}>
                <Image source={{ uri: p.image_url }} style={{ width: 56, height: 56, borderRadius: 11, backgroundColor: '#edf1f6' }} />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={{ fontSize: 13, fontWeight: '900', color: '#edf5ff' }}>{p.name}</Text>
                  <Text style={{ fontSize: 11, color: '#718198', marginTop: 4 }}>{p.category}{p.brand_name ? ' • ' + p.brand_name : ''}</Text>
                </View>
                <TouchableOpacity onPress={() => startEditMasterProduct(p)} style={{ backgroundColor: '#e7f8f3', borderWidth: 1, borderColor: '#bfe8dc', borderRadius: 10, paddingHorizontal: 13, paddingVertical: 9 }}>
                  <Text style={{ color: '#087f70', fontWeight: '900', fontSize: 11 }}>✎ Edit</Text>
                </TouchableOpacity>
              </View>
            ))}
            {!masterLoading && masterProducts.filter(p => (masterFilter === 'All' || p.category === masterFilter) && (p.name + ' ' + p.category).toLowerCase().includes(masterSearch.trim().toLowerCase())).length === 0 ? <Text style={styles.emptyText}>Is filter mein abhi koi product nahi hai.</Text> : null}
          </View>
          <View style={[styles.card, { paddingBottom: 14 }]}>
            <Text style={styles.shopName}>Product Activity Report</Text>
            <Text style={styles.owner}>Master catalogue activity · existing product records se calculated</Text>
            <View style={{ flexDirection: 'row', gap: 9, marginTop: 12 }}>
              {[
                { label: 'TOTAL PRODUCTS', value: masterProducts.length },
                { label: 'ADDED TODAY', value: masterProducts.filter(p => p.created_at && new Date(p.created_at).toDateString() === new Date().toDateString()).length },
                { label: 'THIS MONTH', value: masterProducts.filter(p => { if (!p.created_at) return false; const d = new Date(p.created_at); const n = new Date(); return d.getFullYear() === n.getFullYear() && d.getMonth() === n.getMonth(); }).length },
              ].map((item) => (
                <View key={item.label} style={{ flex: 1, backgroundColor: '#edf5f4', borderRadius: 12, paddingVertical: 13, paddingHorizontal: 8 }}>
                  <Text style={{ fontSize: 20, fontWeight: '900', color: '#087f70', textAlign: 'center' }}>{item.value}</Text>
                  <Text style={{ fontSize: 9, fontWeight: '800', color: '#52647c', textAlign: 'center', marginTop: 5 }}>{item.label}</Text>
                </View>
              ))}
            </View>
            <Text style={[styles.label, { marginTop: 16 }]}>RECENTLY ADDED PRODUCTS</Text>
            {masterProducts.slice().sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)).slice(0, 10).map((p) => (
              <View key={'activity-' + p.id} style={{ paddingVertical: 9, borderBottomWidth: 1, borderBottomColor: '#edf1f6', flexDirection: 'row', alignItems: 'center' }}>
                <View style={{ flex: 1 }}>
                  <Text style={{ fontSize: 12, fontWeight: '800', color: '#172b4d' }}>{p.name}</Text>
                  <Text style={{ fontSize: 10, color: '#718198', marginTop: 3 }}>{p.category}</Text>
                </View>
                <Text style={{ fontSize: 10, color: '#718198' }}>{p.created_at ? new Date(p.created_at).toLocaleDateString() : 'Date unavailable'}</Text>
              </View>
            ))}
            {masterProducts.length === 0 && <Text style={styles.emptyText}>Abhi koi product add nahi hua hai.</Text>}
          </View>
        </ScrollView>
      ) : activeTab === 'shops' ? (
        <>
          <View style={styles.shopSummaryGrid}>
            <View style={styles.shopStat}><Text style={styles.shopStatNumber}>{shopSummary.total_shops || 0}</Text><Text style={styles.shopStatLabel}>TOTAL SHOPS</Text></View>
            <View style={styles.shopStat}><Text style={styles.shopStatNumber}>{shopSummary.payment_pending || 0}</Text><Text style={styles.shopStatLabel}>PAYMENT PENDING</Text></View>
            <View style={styles.shopStat}><Text style={styles.shopStatNumber}>{shopSummary.not_paid || 0}</Text><Text style={styles.shopStatLabel}>NOT PAID</Text></View>
            <View style={styles.shopStat}><Text style={styles.shopStatNumber}>{shopSummary.active || 0}</Text><Text style={styles.shopStatLabel}>ACTIVE</Text></View>
            <View style={styles.shopStat}><Text style={styles.shopStatNumber}>{shopSummary.expired || 0}</Text><Text style={styles.shopStatLabel}>EXPIRED</Text></View>
          </View>
          <ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={shopsLoading} onRefresh={() => loadShopManagement()} />}>
            {shops.length === 0 && !shopsLoading ? (
              <View style={styles.empty}><Text style={styles.emptyTitle}>No shops found</Text><Text style={styles.emptyText}>Registered shops yahan dikhenge.</Text><TouchableOpacity style={styles.outlineBtn} onPress={() => loadShopManagement()}><Text style={styles.outlineText}>Refresh</Text></TouchableOpacity></View>
            ) : shops.map((item) => {
              const status = item.admin_status || 'not_paid';
              const statusLabel = status === 'payment_pending' ? 'PAYMENT PENDING' : status.replace('_', ' ').toUpperCase();
              return (
                <View key={item.shop_id} style={styles.card}>
                  <View style={styles.cardTop}>
                    <Text style={styles.shopName}>{item.shop_name || 'Shop'}</Text>
                    <Text style={[styles.shopStatus, status === 'active' ? styles.statusActive : status === 'payment_pending' ? styles.statusPending : status === 'expired' ? styles.statusExpired : styles.statusUnpaid]}>{statusLabel}</Text>
                  </View>
                  <Text style={styles.owner}>{item.owner_name || 'Owner'} {item.phone ? '• ' + item.phone : ''}</Text>
                  <Text style={styles.shopLocation}>{[item.address, item.area].filter(Boolean).join(', ') || 'Location not provided'}</Text>
                  <View style={styles.infoGrid}>
                    <View style={styles.infoCell}><Text style={styles.infoLabel}>THIS MONTH ORDERS</Text><Text style={styles.infoValue}>{item.orders_this_month || 0}</Text></View>
                    <View style={styles.infoCell}><Text style={styles.infoLabel}>LAST 365 DAYS</Text><Text style={styles.infoValue}>{item.orders_last_365_days || 0}</Text></View>
                  </View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>Category / Email</Text><Text style={styles.detailValue}>{[item.category, item.email].filter(Boolean).join(' • ') || '—'}</Text></View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>Subscription period</Text><Text style={styles.detailValue}>Start: {dateText(item.subscription_started_at)}{'\n'}Expiry: {dateText(item.subscription_expires_at)}</Text></View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>Latest payment / UTR</Text><Text selectable style={styles.detailValue}>{money(item.latest_payment_amount)}  •  {item.latest_payment_utr || 'UTR not submitted'}</Text></View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>Payment status / Submitted</Text><Text style={styles.detailValue}>{(item.latest_payment_status || 'No payment record').toUpperCase()}  •  {dateText(item.payment_submitted_at)}</Text></View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>Payment reviewed at</Text><Text style={styles.detailValue}>{dateText(item.payment_reviewed_at)}</Text></View>
                </View>
              );
            })}
          </ScrollView>
        </>
      ) : (
        <>
          <View style={styles.summary}>
            <View style={styles.summaryIcon}><Text style={styles.summaryIconText}>⌁</Text></View>
            <View style={styles.summaryCopy}><Text style={styles.summaryLabel}>PENDING REQUESTS</Text><Text style={styles.summaryCaption}>Payments waiting for verification</Text></View>
            <Text style={styles.summaryNumber}>{requests.length}</Text>
          </View>
          <ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={loading} onRefresh={() => loadRequests()} />}>
            {requests.length === 0 && !loading ? (
              <View style={styles.empty}><Text style={styles.emptyTitle}>No pending requests</Text><Text style={styles.emptyText}>New seller subscription payments yahan dikhenge.</Text><TouchableOpacity style={styles.outlineBtn} onPress={() => loadRequests()}><Text style={styles.outlineText}>Refresh</Text></TouchableOpacity></View>
            ) : requests.map((item, index) => {
              const id = item.payment_id || item.id || String(index);
              const working = busyId === id;
              return (
                <View key={id} style={styles.card}>
                  <View style={styles.cardTop}><Text style={styles.shopName}>{item.shop_name || 'Shop'}</Text><Text style={styles.pending}>PENDING</Text></View>
                  <Text style={styles.owner}>{item.owner_name || 'Seller'} {item.phone ? '• ' + item.phone : ''}</Text>
                  <View style={styles.infoGrid}>
                    <View style={styles.infoCell}><Text style={styles.infoLabel}>AMOUNT</Text><Text style={styles.infoValue}>{money(item.amount)}</Text></View>
                    <View style={styles.infoCell}><Text style={styles.infoLabel}>AREA</Text><Text style={styles.infoValue}>{item.area || '—'}</Text></View>
                  </View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>UTR / Transaction ID</Text><Text selectable style={styles.detailValue}>{item.utr || '—'}</Text></View>
                  <View style={styles.detailLine}><Text style={styles.detailLabel}>Submitted</Text><Text style={styles.detailValue}>{dateText(item.submitted_at)}</Text></View>
                  <View style={styles.actions}>
                    <TouchableOpacity style={[styles.approveBtn, working && styles.disabled]} disabled={!!busyId} onPress={() => approve(item)}><Text style={styles.actionText}>{working ? 'Please wait…' : 'Approve'}</Text></TouchableOpacity>
                    <TouchableOpacity style={[styles.rejectBtn, working && styles.disabled]} disabled={!!busyId} onPress={() => { setRejecting(item); setReason(''); }}><Text style={styles.actionText}>Reject</Text></TouchableOpacity>
                  </View>
                </View>
              );
            })}
          </ScrollView>
        </>
      )}
      {rejecting && (
        <View style={styles.modalShade}>
          <View style={styles.modal}>
            <Text style={styles.panelTitle}>Reject subscription</Text>
            <Text style={styles.label}>Reason (optional)</Text>
            <TextInput style={[styles.input, styles.reasonInput]} value={reason} onChangeText={setReason} multiline placeholder="Payment could not be verified" placeholderTextColor="#8a96a8" />
            <View style={styles.actions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setRejecting(null)}><Text style={styles.cancelText}>Cancel</Text></TouchableOpacity>
              <TouchableOpacity style={styles.rejectBtn} onPress={reject} disabled={!!busyId}><Text style={styles.actionText}>Confirm Reject</Text></TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe:{flex:1,backgroundColor:'#07172f'},
  center:{flex:1,alignItems:'center',justifyContent:'center',backgroundColor:'#f4f7fc'},
  loginWrap:{flex:1,justifyContent:'center',paddingHorizontal:22,backgroundColor:'#07172f',overflow:'hidden'},
  loginContent:{width:'100%',maxWidth:460,alignSelf:'center'},
  glowOne:{position:'absolute',width:280,height:280,borderRadius:140,backgroundColor:'#153d68',top:-115,right:-100,opacity:.8},
  glowTwo:{position:'absolute',width:220,height:220,borderRadius:110,backgroundColor:'#123f4c',bottom:-95,left:-95,opacity:.65},
  brandMark:{width:68,height:68,borderRadius:22,backgroundColor:'#e5fbf5',alignItems:'center',justifyContent:'center',alignSelf:'center',marginBottom:15,borderWidth:1,borderColor:'#8ce4ce'},
  brandK:{fontSize:25,fontWeight:'900',color:'#087f70',letterSpacing:-1},
  brand:{fontSize:30,fontWeight:'900',color:'#fff',textAlign:'center',letterSpacing:-.8},
  brandAccent:{color:'#62dfc3'},
  subBrand:{fontSize:10,fontWeight:'800',letterSpacing:2,color:'#a9bfdc',textAlign:'center',marginTop:8,marginBottom:28},
  panel:{backgroundColor:'#fff',borderRadius:25,padding:22,borderWidth:1,borderColor:'#e6edf5',shadowColor:'#000',shadowOpacity:.2,shadowRadius:24,shadowOffset:{width:0,height:12},elevation:12},
  secureTag:{alignSelf:'flex-start',backgroundColor:'#e7f8f3',borderRadius:20,paddingHorizontal:11,paddingVertical:6,marginBottom:17},
  secureTagText:{fontSize:9,fontWeight:'900',letterSpacing:1.1,color:'#087f70'},
  panelTitle:{fontSize:25,fontWeight:'900',color:'#122743',letterSpacing:-.5},
  panelSub:{fontSize:13,color:'#75849a',marginTop:5,marginBottom:8},
  label:{fontSize:10,fontWeight:'900',color:'#53647d',marginBottom:8,marginTop:17,letterSpacing:1},
  input:{borderWidth:1,borderColor:'#dce5ef',borderRadius:13,paddingHorizontal:15,paddingVertical:14,fontSize:15,color:'#172b4d',backgroundColor:'#f8fafd'},
  primaryBtn:{backgroundColor:'#087f70',borderRadius:13,padding:16,alignItems:'center',justifyContent:'center',marginTop:24,minHeight:52,shadowColor:'#087f70',shadowOpacity:.22,shadowRadius:12,shadowOffset:{width:0,height:6},elevation:5},
  primaryDisabled:{opacity:.7},
  primaryText:{color:'#fff',fontWeight:'900',letterSpacing:1.2,fontSize:13},
  hint:{fontSize:11,color:'#8795a8',lineHeight:17,marginTop:17,textAlign:'center'},
  footerNote:{fontSize:9,color:'#7e98b8',letterSpacing:2,fontWeight:'800',textAlign:'center',marginTop:25},
  header:{backgroundColor:'#0b1d3a',paddingHorizontal:16,paddingTop:12,paddingBottom:16,flexDirection:'row',alignItems:'center',justifyContent:'space-between',borderBottomLeftRadius:20,borderBottomRightRadius:20},
  headerBrandRow:{flexDirection:'row',alignItems:'center',flex:1},
  headerMark:{width:40,height:40,borderRadius:13,backgroundColor:'#dff8f1',alignItems:'center',justifyContent:'center',marginRight:10},
  headerMarkText:{fontSize:16,fontWeight:'900',color:'#087f70'},
  headerEyebrow:{fontSize:9,fontWeight:'900',color:'#65d9bd',letterSpacing:1.8,marginBottom:3},
  headerTitle:{fontSize:19,fontWeight:'900',color:'#fff',letterSpacing:-.4},
  headerSub:{fontSize:10,color:'#b3c4da',marginTop:3},
  logoutBtn:{borderWidth:1,borderColor:'#516783',borderRadius:11,paddingHorizontal:11,paddingVertical:9,marginLeft:8},
  logoutText:{color:'#fff',fontWeight:'800',fontSize:11},
  tabBarViewport:{flexGrow:0,flexShrink:0,height:82,marginTop:8,marginBottom:5},
  tabBarScroll:{flexDirection:'row',alignItems:'center',paddingHorizontal:12,paddingVertical:8,backgroundColor:'#e7edf5',borderRadius:15,borderWidth:1,borderColor:'#dce5ef',minHeight:76},
  tabButton:{width:116,height:58,flexGrow:0,flexShrink:0,marginHorizontal:3,paddingVertical:7,paddingHorizontal:6,borderRadius:11,alignItems:'center',justifyContent:'center'},
  tabActive:{backgroundColor:'#fff',borderWidth:1,borderColor:'#ccebe3',shadowColor:'#19314f',shadowOpacity:.1,shadowRadius:5,elevation:3},
  tabText:{fontSize:10,fontWeight:'900',color:'#42536b',textAlign:'center'},
  tabTextActive:{color:'#087f70'},
  tabHint:{fontSize:9,fontWeight:'700',color:'#718198',marginTop:3,textAlign:'center'},
  tabHintActive:{color:'#087f70'},
  shopSummaryGrid:{flexDirection:'row',flexWrap:'wrap',gap:8,marginHorizontal:12,marginTop:10,marginBottom:12},
  shopStat:{minWidth:'30%',flexGrow:1,backgroundColor:'#fff',borderRadius:14,padding:11,borderWidth:1,borderColor:'#e7edf5'},
  shopStatNumber:{fontSize:22,fontWeight:'900',color:'#173657'},
  shopStatLabel:{fontSize:8,fontWeight:'900',letterSpacing:.5,color:'#8291a5',marginTop:4},
  shopStatus:{fontSize:8,fontWeight:'900',paddingHorizontal:8,paddingVertical:6,borderRadius:20,overflow:'hidden'},
  statusActive:{color:'#087f70',backgroundColor:'#e4f7f2'},
  statusPending:{color:'#986000',backgroundColor:'#fff2d6'},
  statusExpired:{color:'#a13d4c',backgroundColor:'#ffebee'},
  statusUnpaid:{color:'#5c6c82',backgroundColor:'#edf1f6'},
  shopLocation:{fontSize:11,color:'#60738b',marginTop:6,lineHeight:16},
  summary:{backgroundColor:'#fff',marginHorizontal:15,marginTop:15,marginBottom:16,padding:16,borderRadius:18,flexDirection:'row',alignItems:'center',borderWidth:1,borderColor:'#e8eef5',shadowColor:'#19314f',shadowOpacity:.06,shadowRadius:12,shadowOffset:{width:0,height:5},elevation:3},
  summaryIcon:{width:43,height:43,borderRadius:14,backgroundColor:'#e4f7f2',alignItems:'center',justifyContent:'center',marginRight:12},
  summaryIconText:{fontSize:25,fontWeight:'900',color:'#087f70'},
  summaryCopy:{flex:1},
  summaryLabel:{fontSize:10,fontWeight:'900',color:'#52657d',letterSpacing:1.1},
  summaryCaption:{fontSize:10,color:'#91a0b2',marginTop:4},
  summaryNumber:{fontSize:30,fontWeight:'900',color:'#087f70',marginLeft:8},
  list:{paddingHorizontal:12,paddingTop:5,paddingBottom:34},
  empty:{backgroundColor:'#fff',borderRadius:20,padding:27,alignItems:'center',marginTop:7,borderWidth:1,borderColor:'#e8eef5'},
  emptyTitle:{fontSize:18,fontWeight:'900',color:'#172b4d'},
  emptyText:{fontSize:12,color:'#8190a4',textAlign:'center',marginTop:8,lineHeight:19},
  outlineBtn:{borderWidth:1,borderColor:'#087f70',borderRadius:11,paddingHorizontal:22,paddingVertical:11,marginTop:18,backgroundColor:'#f1fbf8'},
  outlineText:{color:'#087f70',fontWeight:'900',fontSize:12},
  card:{backgroundColor:'#fff',borderRadius:19,padding:17,marginBottom:14,borderWidth:1,borderColor:'#e7edf5',shadowColor:'#19314f',shadowOpacity:.05,shadowRadius:10,shadowOffset:{width:0,height:4},elevation:2},
  cardTop:{flexDirection:'row',justifyContent:'space-between',alignItems:'center'},
  shopName:{fontSize:17,fontWeight:'900',color:'#172b4d',flex:1,letterSpacing:-.2},
  pending:{fontSize:9,fontWeight:'900',color:'#986000',backgroundColor:'#fff2d6',paddingHorizontal:10,paddingVertical:6,borderRadius:20,overflow:'hidden',letterSpacing:.6},
  owner:{fontSize:12,color:'#78879b',marginTop:7},
  infoGrid:{flexDirection:'row',marginTop:17,backgroundColor:'#f6f9fc',borderRadius:13,padding:12},
  infoCell:{flex:1},
  infoLabel:{fontSize:9,fontWeight:'900',color:'#8998aa',letterSpacing:1},
  infoValue:{fontSize:15,fontWeight:'900',color:'#1a3453',marginTop:5},
  detailLine:{borderTopWidth:1,borderTopColor:'#edf1f6',paddingTop:11,marginTop:12},
  detailLabel:{fontSize:10,color:'#8b99aa',fontWeight:'700'},
  detailValue:{fontSize:12,fontWeight:'800',color:'#263b5c',marginTop:4},
  actions:{flexDirection:'row',gap:10,marginTop:17},
  approveBtn:{flex:1,backgroundColor:'#087f70',padding:14,borderRadius:12,alignItems:'center'},
  rejectBtn:{flex:1,backgroundColor:'#d84c5c',padding:14,borderRadius:12,alignItems:'center'},
  actionText:{color:'#fff',fontWeight:'900',fontSize:12,letterSpacing:.3},
  disabled:{opacity:.55},
  cancelBtn:{flex:1,backgroundColor:'#edf1f6',padding:14,borderRadius:12,alignItems:'center'},
  cancelText:{color:'#34445d',fontWeight:'900'},
  modalShade:{position:'absolute',left:0,right:0,top:0,bottom:0,backgroundColor:'rgba(4,14,30,.62)',justifyContent:'center',padding:22},
  modal:{backgroundColor:'#fff',borderRadius:21,padding:20,borderWidth:1,borderColor:'#e7edf5'},
  reasonInput:{minHeight:90,textAlignVertical:'top'}
});
