import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getCarById, markAsSold } from '../services/carService';
import { supabase } from '../supabaseClient';
import { FavoritesContext } from '../context/FavoritesContext';
import ImageSlider from '../components/ImageSlider';
import Notification from '../components/Notification';
import ConfirmModal from '../components/ConfirmModal';
import { Loader2, Calendar, Gauge, Fuel, User, MapPin, Heart, MessageCircle, Tag, Phone } from 'lucide-react';
import './CarDetail.css';

const CarDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);
  const [markingSold, setMarkingSold] = useState(false);
  const [showPhone, setShowPhone] = useState(false);
  const [notification, setNotification] = useState(null);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const { toggleFavorite, isFavorite } = useContext(FavoritesContext);

  useEffect(() => {
    const fetchCar = async () => {
      try {
        const data = await getCarById(id);
        setCar(data);
      } catch (error) {
        console.error('Error fetching car details:', error);
        // navigate('/'); // Commented out to avoid redirect if id is UUID but expected as integer or vice versa
      } finally {
        setLoading(false);
      }
    };
    fetchCar();
  }, [id, navigate]);

  const handleMarkAsSold = async () => {
    const inputCode = prompt('Մուտքագրեք սեփականատիրոջ կոդը՝ մեքենան վաճառված նշելու համար:');
    
    if (inputCode === car.owner_code) {
      setMarkingSold(true);
      try {
        await markAsSold(car.id);
        setCar({ ...car, is_sold: true });
        setNotification({ message: 'Մեքենան նշվեց որպես վաճառված: Ադմինը կջնջի այն շուտով:', type: 'success' });
      } catch (error) {
        console.error('Error marking as sold:', error);
        setNotification({ message: 'Սխալ տեղի ունեցավ:', type: 'error' });
      } finally {
        setMarkingSold(false);
      }
    } else if (inputCode !== null) {
      setNotification({ message: 'Սխալ կոդ: Միայն սեփականատերը կարող է նշել որպես վաճառված:', type: 'error' });
    }
  };

  const [isAdmin, setIsAdmin] = useState(false);

  useEffect(() => {
    const checkAdmin = async () => {
      const localAuth = localStorage.getItem('isAdminLoggedIn');
      if (localAuth === 'true') {
        setIsAdmin(true);
        return;
      }
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session) setIsAdmin(true);
      } catch (e) {
        setIsAdmin(false);
      }
    };
    checkAdmin();
  }, []);

  if (loading) return <div className="admin-loading"><Loader2 className="animate-spin" /></div>;
  if (!car) return <div className="container">Car not found</div>;
  if (car && car.status !== 'approved' && !isAdmin) {
    return <div className="container">This car is not available for viewing.</div>;
  }

  const displayImages = car.images && car.images.length > 0 ? car.images : [car.main_image];

  return (
    <div className="container car-detail-page">
      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}
      <div className="detail-layout">
        <div className="detail-main">
          <ImageSlider images={displayImages} />
          
          <section className="detail-section">
            <h2>Նկարագրություն</h2>
            <p className="description-text">{car.description}</p>
          </section>

          <section className="detail-section">
            <h2>Տեխնիկական բնութագիր</h2>
            <div className="specs-grid">
              <div className="spec-item">
                <span className="spec-label">Մակնիշ</span>
                <span className="spec-value">{car.brand}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Մոդել</span>
                <span className="spec-value">{car.model}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Տարեթիվ</span>
                <span className="spec-value">{car.year}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Վազք</span>
                <span className="spec-value">{car.mileage.toLocaleString()} կմ</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Տարածաշրջան</span>
                <span className="spec-value">{car.region}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Քաղաք / Գյուղ</span>
                <span className="spec-value">{car.city}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Շարժիչի ծավալ</span>
                <span className="spec-value">{car.engine_volume}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Ձիաուժ</span>
                <span className="spec-value">{car.horsepower} hp</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Վառելիք</span>
                <span className="spec-value">{car.fuel_type}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Փոխանցման տուփ</span>
                <span className="spec-value">{car.transmission}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Թափք</span>
                <span className="spec-value">{car.body_type}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Գույն</span>
                <span className="spec-value">{car.color}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Վիճակ</span>
                <span className="spec-value">{car.condition}</span>
              </div>
              <div className="spec-item">
                <span className="spec-label">Երկիր</span>
                <span className="spec-value">{car.country}</span>
              </div>
            </div>
          </section>
        </div>

        <aside className="detail-sidebar">
          <div className="sticky-sidebar">
            <div className="price-card">
              <div className="price-header">
                <h1 className="car-title">{car.brand} {car.model}</h1>
                <p className="car-price">${car.price.toLocaleString()}</p>
              </div>
              
              <div className="quick-specs">
                <div className="q-spec">
                  <Calendar size={18} />
                  <span>{car.year}</span>
                </div>
                <div className="q-spec">
                  <Gauge size={18} />
                  <span>{car.mileage.toLocaleString()} կմ</span>
                </div>
                <div className="q-spec">
                  <Fuel size={18} />
                  <span>{car.fuel_type}</span>
                </div>
              </div>

              <div className="action-buttons">
                {car.is_sold ? (
                  <div className="sold-badge-large">
                    <Tag size={24} /> ՎԱՃԱՌՎԱԾ Է
                  </div>
                ) : (
                  <>
                    <button className="contact-btn" onClick={() => setShowPhone(!showPhone)}>
                      <Phone size={20} /> {showPhone ? car.phone : 'Ցույց տալ հեռախոսահամարը'}
                    </button>
                    <button 
                      className="sold-btn"
                      onClick={handleMarkAsSold}
                      disabled={markingSold}
                    >
                      <Tag size={20} /> {markingSold ? 'Մշակվում է...' : 'Նշել որպես վաճառված'}
                    </button>
                  </>
                )}
                <button 
                  className={`fav-btn ${isFavorite(car.id) ? 'active' : ''}`}
                  onClick={() => toggleFavorite(car.id)}
                >
                  <Heart size={20} fill={isFavorite(car.id) ? "currentColor" : "none"} /> 
                  {isFavorite(car.id) ? 'Ընտրված է' : 'Ավելացնել ընտրվածներում'}
                </button>
              </div>
            </div>

            <div className="seller-card">
              <h3>Վաճառողի տվյալները</h3>
              <div className="seller-info">
                <div className="seller-row">
                  <User size={18} />
                  <span>Անհատ ձեռնարկատեր</span>
                </div>
                <div className="seller-row">
                  <MapPin size={18} />
                  <span>{car.country}</span>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};

export default CarDetail;
