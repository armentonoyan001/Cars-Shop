import { supabase, uploadImage as supabaseUploadImage } from '../supabaseClient';

// LocalStorage-іну функцияи баромот
const LOCAL_STORAGE_KEY = 'cars_data';

const getLocalCars = () => {
  const data = localStorage.getItem(LOCAL_STORAGE_KEY);
  return data ? JSON.parse(data) : [];
};

const saveLocalCars = (cars) => {
  localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(cars));
};

export const getCars = async (approvedOnly = true) => {
  try {
    let query = supabase
      .from('cars')
      .select('*')
      .order('created_at', { ascending: false });

    if (approvedOnly) {
      query = query.eq('status', 'approved');
    }

    const { data, error } = await query;
    if (error) throw error;
    return data;
  } catch (err) {
    console.warn('Supabase достур эмес, LocalStorage-до уlanatilat:', err);
    const localCars = getLocalCars();
    if (approvedOnly) {
      return localCars.filter(car => car.status === 'approved');
    }
    return localCars;
  }
};

export const getCarById = async (id) => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw error;
    return data;
  } catch (err) {
    const localCars = getLocalCars();
    return localCars.find(c => c.id === id || c.id === parseInt(id));
  }
};

export const createCar = async (carData) => {
  try {
    console.log('Supabase-ка кошуулууба:', carData);
    const carDataWithStatus = {
      ...carData,
      status: 'pending',
      is_approved: false,
      is_sold: false
    };
    const { data, error } = await supabase
      .from('cars')
      .insert([carDataWithStatus])
      .select();
    if (error) throw error;
    return data[0];
  } catch (err) {
    console.warn('Supabase-ка кирди, LocalStorage-га сактылууда:', err);
    const localCars = getLocalCars();
    const newCar = {
      ...carData,
      id: Date.now(),
      created_at: new Date().toISOString(),
      status: 'pending',
      is_approved: false,
      is_sold: false
    };
    localCars.unshift(newCar);
    saveLocalCars(localCars);
    return newCar;
  }
};

export const updateCar = async (id, carData) => {
  const { data, error } = await supabase
    .from('cars')
    .update(carData)
    .eq('id', id)
    .select();
  if (error) throw error;
  return data[0];
};

export const deleteCar = async (id) => {
  try {
    const { error } = await supabase
      .from('cars')
      .delete()
      .eq('id', id);
    if (error) throw error;
  } catch (err) {
    console.warn('LocalStorage-ден жерилир...', id);
    const localCars = getLocalCars();
    const filteredCars = localCars.filter(c => c.id !== id && c.id !== parseInt(id));
    saveLocalCars(filteredCars);
  }
};

export const approveCar = async (id) => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .update({ status: 'approved', is_approved: true })
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  } catch (err) {
    console.warn('LocalStorage-га tasdiktilmo...', id);
    const localCars = getLocalCars();
    const carIndex = localCars.findIndex(c => c.id === id || c.id === parseInt(id));
    if (carIndex !== -1) {
      localCars[carIndex].is_approved = true;
      localCars[carIndex].status = 'approved';
      saveLocalCars(localCars);
      return localCars[carIndex];
    }
    return null;
  }
};

export const rejectCar = async (id) => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .update({ status: 'rejected', is_approved: false })
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  } catch (err) {
    console.warn('LocalStorage-га rad etilmo...', id);
    const localCars = getLocalCars();
    const carIndex = localCars.findIndex(c => c.id === id || c.id === parseInt(id));
    if (carIndex !== -1) {
      localCars[carIndex].is_approved = false;
      localCars[carIndex].status = 'rejected';
      saveLocalCars(localCars);
      return localCars[carIndex];
    }
    return null;
  }
};

export const markAsSold = async (id) => {
  try {
    const { data, error } = await supabase
      .from('cars')
      .update({ is_sold: true })
      .eq('id', id)
      .select();
    if (error) throw error;
    return data[0];
  } catch (err) {
    console.warn('LocalStorage-ga sotildi deb belgilamo...', id);
    const localCars = getLocalCars();
    const carIndex = localCars.findIndex(c => c.id === id || c.id === parseInt(id));
    if (carIndex !== -1) {
      localCars[carIndex].is_sold = true;
      saveLocalCars(localCars);
      return localCars[carIndex];
    }
    return null;
  }
};

export const uploadImage = async (file) => {
  return await supabaseUploadImage(file);
};

export const uploadImages = async (files, onProgress) => {
  const urls = [];
  for (let i = 0; i < files.length; i++) {
    if (onProgress) onProgress(i + 1, files.length);
    const url = await uploadImage(files[i]);
    urls.push(url);
  }
  return urls;
};

export const deleteImage = async (url) => {
  try {
    if (!url) return;
    const fileName = url.split('/').pop();
    const { error } = await supabase.storage
      .from('images')
      .remove([fileName]);
    if (error) throw error;
  } catch (error) {
    console.error('Error deleting image:', error);
  }
};
