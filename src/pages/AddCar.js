import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createCar, uploadImage, deleteImage } from '../services/carService';
import ImageSlider from '../components/ImageSlider';
import Notification from '../components/Notification';
import { Loader2, Upload, X, ChevronRight, ChevronLeft, CheckCircle, Info, Image as ImageIcon, Phone, ShieldCheck, Eye, EyeOff, MapPin as MapPinIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import './AddCar.css';

const AddCar = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [images, setImages] = useState([]);
  const [mainImage, setMainImage] = useState('');
  const [notification, setNotification] = useState(null);
  const [showCode, setShowCode] = useState(false);
  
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
    condition: 'Used',
    country: 'Armenia',
    region: '',
    city: '',
    phone: '',
    owner_code: '',
    description: ''
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleImageChange = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setLoading(true);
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
      setNotification({ message: `Սխալ նկարը վերբեռնելիս: ${error.message}`, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const removeImage = async (urlToRemove) => {
    setImages(prev => prev.filter(url => url !== urlToRemove));
    if (mainImage === urlToRemove) {
      const remaining = images.filter(url => url !== urlToRemove);
      setMainImage(remaining.length > 0 ? remaining[0] : '');
    }
    await deleteImage(urlToRemove);
  };

  const nextStep = () => setStep(prev => prev + 1);
  const prevStep = () => setStep(prev => prev - 1);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (images.length === 0) {
      setNotification({ message: 'Խնդրում ենք ավելացնել գոնե մեկ նկար', type: 'error' });
      setStep(3);
      return;
    }

    setLoading(true);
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

      await createCar(carData);
      setNotification({ message: 'Մեքենան հաջողությամբ ուղարկվեց հաստատման:', type: 'success' });
      setTimeout(() => navigate('/'), 2000);
    } catch (error) {
      console.error('Error creating car:', error);
      setNotification({ message: `Չհաջողվեց ավելացնել մեքենան: ${error.message}`, type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const renderStepIndicator = () => (
    <div className="stepper">
      <div className={`step ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
        <div className="step-number">{step > 1 ? <CheckCircle size={20} /> : 1}</div>
        <span>Տեխնիկական</span>
      </div>
      <div className="step-line"></div>
      <div className={`step ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
        <div className="step-number">{step > 2 ? <CheckCircle size={20} /> : 2}</div>
        <span>Կոնտակտային</span>
      </div>
      <div className="step-line"></div>
      <div className={`step ${step >= 3 ? 'active' : ''}`}>
        <div className="step-number">3</div>
        <span>Նկարներ</span>
      </div>
    </div>
  );

  return (
    <div className="container add-car-page">
      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}
      
      <div className="add-car-header">
        <h1>Ավելացնել նոր մեքենա</h1>
        <p>Լրացրեք տվյալները և ձեր հայտը կհաստատվի ադմինի կողմից</p>
      </div>

      {renderStepIndicator()}

      <form onSubmit={handleSubmit} className="add-car-form-new">
        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div 
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="form-step-content"
            >
              <div className="section-title">
                <Info className="text-primary" />
                <h2>Տեխնիկական տվյալներ</h2>
              </div>
              <div className="form-grid-new">
                <div className="form-group-new">
                  <label>Մակնիշ *</label>
                  <input type="text" name="brand" value={formData.brand} onChange={handleChange} required placeholder="Օրինակ՝ BMW" />
                </div>
                <div className="form-group-new">
                  <label>Մոդել *</label>
                  <input type="text" name="model" value={formData.model} onChange={handleChange} required placeholder="Օրինակ՝ X5" />
                </div>
                <div className="form-group-new">
                  <label>Տարեթիվ *</label>
                  <input type="number" name="year" value={formData.year} onChange={handleChange} required placeholder="2023" />
                </div>
                <div className="form-group-new">
                  <label>Գին (USD) *</label>
                  <input type="number" name="price" value={formData.price} onChange={handleChange} required placeholder="50000" />
                </div>
                <div className="form-group-new">
                  <label>Վազք (կմ) *</label>
                  <input type="number" name="mileage" value={formData.mileage} onChange={handleChange} required placeholder="10000" />
                </div>
                <div className="form-group-new">
                  <label>Շարժիչի ծավալ *</label>
                  <input type="text" name="engine_volume" value={formData.engine_volume} onChange={handleChange} required placeholder="3.0L" />
                </div>
                <div className="form-group-new">
                  <label>Ձիաուժ *</label>
                  <input type="number" name="horsepower" value={formData.horsepower} onChange={handleChange} required placeholder="300" />
                </div>
                <div className="form-group-new">
                  <label>Վառելիք *</label>
                  <select name="fuel_type" value={formData.fuel_type} onChange={handleChange} required>
                    <option value="">Ընտրել</option>
                    <option value="Benzin">Բենզին</option>
                    <option value="Diesel">Դիզել</option>
                    <option value="Gas">Գազ</option>
                    <option value="Hybrid">Հիբրիդ</option>
                    <option value="Electric">Էլեկտրական</option>
                  </select>
                </div>
                <div className="form-group-new">
                  <label>Փոխանցման տուփ *</label>
                  <select name="transmission" value={formData.transmission} onChange={handleChange} required>
                    <option value="">Ընտրել</option>
                    <option value="Automatic">Ավտոմատ</option>
                    <option value="Manual">Մեխանիկական</option>
                    <option value="Robot">Ռոբոտ</option>
                  </select>
                </div>
                <div className="form-group-new">
                  <label>Թափքի տեսակ *</label>
                  <input type="text" name="body_type" value={formData.body_type} onChange={handleChange} required placeholder="Sedan" />
                </div>
                <div className="form-group-new">
                  <label>Գույն *</label>
                  <input type="text" name="color" value={formData.color} onChange={handleChange} required placeholder="Black" />
                </div>
              </div>
              <div className="step-actions">
                <div></div>
                <button type="button" onClick={nextStep} className="btn-next">
                  Հաջորդը <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="form-step-content"
            >
              <div className="section-title">
                <Phone className="text-primary" />
                <h2>Կոնտակտային տվյալներ</h2>
              </div>
              <div className="form-grid-new">
                <div className="form-group-new">
                  <label>Հեռախոսահամար *</label>
                  <input type="text" name="phone" value={formData.phone} onChange={handleChange} required placeholder="+374 00 000000" />
                </div>
                <div className="form-group-new">
                  <label>Սեփականատիրոջ կոդ (մինչև 4 նիշ) *</label>
                  <div className="password-input-wrapper">
                    <input 
                      type={showCode ? "text" : "password"} 
                      name="owner_code" 
                      value={formData.owner_code} 
                      onChange={handleChange} 
                      required 
                      maxLength="4"
                      placeholder="Օրինակ՝ 1234" 
                    />
                    <button type="button" className="toggle-password" onClick={() => setShowCode(!showCode)}>
                      {showCode ? <EyeOff size={20} /> : <Eye size={20} />}
                    </button>
                  </div>
                </div>
                <div className="form-group-new">
                  <label>Երկիր *</label>
                  <input type="text" name="country" value={formData.country} onChange={handleChange} required />
                </div>
                <div className="form-group-new">
                  <label>Տարածաշրջան (Մարզ) *</label>
                  <input type="text" name="region" value={formData.region} onChange={handleChange} required placeholder="Օրինակ՝ Կոտայք" />
                </div>
                <div className="form-group-new">
                  <label>Քաղաք / Գյուղ *</label>
                  <input type="text" name="city" value={formData.city} onChange={handleChange} required placeholder="Օրինակ՝ Հրազդան" />
                </div>
              </div>
              <div className="form-section-new full-width">
                <label>Լրացուցիչ նկարագրություն</label>
                <textarea name="description" value={formData.description} onChange={handleChange} rows="5" placeholder="Մանրամասն նկարագրեք մեքենայի վիճակը..."></textarea>
              </div>
              <div className="step-actions">
                <button type="button" onClick={prevStep} className="btn-prev">
                  <ChevronLeft size={18} /> Հետ
                </button>
                <button type="button" onClick={nextStep} className="btn-next">
                  Հաջորդը <ChevronRight size={18} />
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="form-step-content"
            >
              <div className="section-title">
                <ImageIcon className="text-primary" />
                <h2>Նկարների վերբեռնում</h2>
              </div>
              
              <div className="upload-container-new">
                <label className="modern-upload-btn">
                  <Upload size={32} />
                  <div className="upload-text">
                    <strong>Սեղմեք այստեղ</strong>
                    <span>կամ տեղափոխեք նկարները</span>
                  </div>
                  <input type="file" multiple accept="image/*,.heic,.heif" onChange={handleImageChange} hidden />
                </label>
                {loading && <div className="loading-spinner"><Loader2 className="animate-spin" /> Վերբեռնվում է...</div>}
              </div>

              {images.length > 0 && (
                <div className="preview-container-new">
                  <p className="preview-hint">Ընտրեք գլխավոր նկարը սլայդերում:</p>
                  <ImageSlider 
                    images={images} 
                    editable={true} 
                    onMainImageSelect={setMainImage} 
                    selectedMainImage={mainImage}
                  />
                  <div className="mini-previews">
                    {images.map(img => (
                      <div key={img} className={`mini-item ${mainImage === img ? 'is-main' : ''}`}>
                        <img src={img} alt="Preview" />
                        <button type="button" onClick={() => removeImage(img)} className="btn-remove-mini">
                          <X size={12} />
                        </button>
                        {mainImage === img && <div className="main-tag">Գլխավոր</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="step-actions">
                <button type="button" onClick={prevStep} className="btn-prev">
                  <ChevronLeft size={18} /> Հետ
                </button>
                <button type="submit" className="btn-submit" disabled={loading || images.length === 0}>
                  {loading ? <Loader2 className="animate-spin" /> : <><ShieldCheck size={20} /> Հրապարակել</>}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </form>
    </div>
  );
};

export default AddCar;
