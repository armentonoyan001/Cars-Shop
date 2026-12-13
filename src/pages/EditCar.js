import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCarById, updateCar, uploadImage, deleteImage } from '../services/carService';
import ImageSlider from '../components/ImageSlider';
import { Loader2, Upload, X } from 'lucide-react';
import './AddCar.css'; // Reuse AddCar styles

const EditCar = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [images, setImages] = useState([]);
  const [mainImage, setMainImage] = useState('');
  const [formData, setFormData] = useState({
    brand: '',
    model: '',
    year: '',
    price: '',
    mileage: '',
    engine_volume: '',
    horsepower: '',
    fuel_type: '',
    transmission: '',
    body_type: '',
    color: '',
    condition: '',
    country: '',
    description: ''
  });

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const car = await getCarById(id);
        setFormData({
          brand: car.brand,
          model: car.model,
          year: car.year,
          price: car.price,
          mileage: car.mileage,
          engine_volume: car.engine_volume,
          horsepower: car.horsepower,
          fuel_type: car.fuel_type,
          transmission: car.transmission,
          body_type: car.body_type,
          color: car.color,
          condition: car.condition,
          country: car.country,
          description: car.description
        });
        setImages(car.images || []);
        setMainImage(car.main_image || '');
      } catch (error) {
        console.error('Error fetching car:', error);
        alert('Car not found');
        navigate('/admin');
      } finally {
        setLoading(false);
      }
    };
    fetchCar();
  }, [id, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setSaving(true);
    try {
      for (const file of files) {
        const url = await uploadImage(file);
        setImages(prev => {
          const updated = [...prev, url];
          if (!mainImage && updated.length === 1) setMainImage(url);
          return updated;
        });
      }
    } catch (error) {
      alert(`Սխալ նկարը վերբեռնելիս: ${error.message}`);
    } finally {
      setSaving(false);
    }
  };

  const removeImage = async (urlToRemove) => {
    setImages(prev => prev.filter(url => url !== urlToRemove));
    if (mainImage === urlToRemove) {
      const remaining = images.filter(url => url !== urlToRemove);
      setMainImage(remaining.length > 0 ? remaining[0] : '');
    }
    // Delete from storage
    await deleteImage(urlToRemove);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const carData = {
        ...formData,
        year: parseInt(formData.year),
        price: parseFloat(formData.price),
        mileage: parseInt(formData.mileage),
        horsepower: parseInt(formData.horsepower),
        images: images,
        main_image: mainImage || images[0]
      };

      await updateCar(id, carData);
      navigate('/admin');
    } catch (error) {
      console.error('Error updating car:', error);
      alert('Failed to update car');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="admin-loading"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="container add-car-page">
      <h1>Խմբագրել մեքենան</h1>
      <form onSubmit={handleSubmit} className="add-car-form">
        <div className="form-section">
          <h2>Տեխնիկական տվյալներ</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Մակնիշ *</label>
              <input type="text" name="brand" value={formData.brand} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Մոդել *</label>
              <input type="text" name="model" value={formData.model} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Տարեթիվ *</label>
              <input type="number" name="year" value={formData.year} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Գին (USD) *</label>
              <input type="number" name="price" value={formData.price} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Վազք (կմ) *</label>
              <input type="number" name="mileage" value={formData.mileage} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Շարժիչի ծավալ *</label>
              <input type="text" name="engine_volume" value={formData.engine_volume} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Ձիաուժ *</label>
              <input type="number" name="horsepower" value={formData.horsepower} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Վառելիքի տեսակ *</label>
              <select name="fuel_type" value={formData.fuel_type} onChange={handleChange} required>
                <option value="Benzin">Բենզին</option>
                <option value="Diesel">Դիզել</option>
                <option value="Gas">Գազ</option>
                <option value="Hybrid">Հիբրիդ</option>
                <option value="Electric">Էլեկտրական</option>
              </select>
            </div>
            <div className="form-group">
              <label>Փոխանցման տուփ *</label>
              <select name="transmission" value={formData.transmission} onChange={handleChange} required>
                <option value="Automatic">Ավտոմատ</option>
                <option value="Manual">Մեխանիկական</option>
                <option value="Tiptronic">Տիպտրոնիկ</option>
              </select>
            </div>
            <div className="form-group">
              <label>Թափքի տեսակ *</label>
              <input type="text" name="body_type" value={formData.body_type} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Գույն *</label>
              <input type="text" name="color" value={formData.color} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label>Վիճակ *</label>
              <select name="condition" value={formData.condition} onChange={handleChange} required>
                <option value="New">Նոր</option>
                <option value="Used">Օգտագործված</option>
              </select>
            </div>
            <div className="form-group">
              <label>Երկիր *</label>
              <input type="text" name="country" value={formData.country} onChange={handleChange} required />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2>Նկարագրություն</h2>
          <textarea 
            name="description" 
            value={formData.description} 
            onChange={handleChange} 
            rows="5" 
          ></textarea>
        </div>

        <div className="form-section">
          <h2>Նկարներ</h2>
          <div className="image-upload-wrapper">
            <label className="upload-btn">
              <Upload size={20} />
              Ավելացնել նկարներ
              <input type="file" multiple accept="image/*,.heic,.heif" onChange={handleImageChange} hidden />
            </label>
            {saving && <div className="loading-indicator"><Loader2 className="animate-spin" /> Պահպանվում է...</div>}
          </div>

          {images.length > 0 && (
            <div className="image-preview-section">
              <ImageSlider 
                images={images} 
                editable={true} 
                onMainImageSelect={setMainImage} 
                selectedMainImage={mainImage}
              />
              <div className="image-list">
                {images.map(img => (
                  <div key={img} className="image-item">
                    <img src={img} alt="Preview" />
                    <button type="button" onClick={() => removeImage(img)} className="remove-img">
                      <X size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <button type="submit" className="submit-btn" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : 'Պահպանել փոփոխությունները'}
        </button>
      </form>
    </div>
  );
};

export default EditCar;
