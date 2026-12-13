import React, { useState, useEffect } from 'react';
import { getCars, deleteCar, approveCar, rejectCar } from '../services/carService';
import { Link } from 'react-router-dom';
import Notification from '../components/Notification';
import ConfirmModal from '../components/ConfirmModal';
import { Edit2, Trash2, Plus, Loader2, CheckCircle, Clock, Tag, X } from 'lucide-react';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notification, setNotification] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState({ isOpen: false, id: null });

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const data = await getCars(false); // Fetch all cars for admin
      setCars(data);
    } catch (error) {
      console.error('Error fetching cars:', error);
      setNotification({ message: 'Х‰Х°ХЎХ»ХёХІХѕХҐЦЃ ХўХҐХјХ¶ХҐХ¬ ХґХҐЦ„ХҐХ¶ХЎХ¶ХҐЦЂХЁ:', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    setConfirmDelete({ isOpen: true, id });
  };

  const confirmDeleteAction = async () => {
    const id = confirmDelete.id;
    try {
      await deleteCar(id);
      setCars(cars.filter(car => car.id !== id));
      setNotification({ message: 'Х„ХҐЦ„ХҐХ¶ХЎХ¶ Х»Х¶Х»ХѕХҐЦЃ:', type: 'success' });
    } catch (error) {
      console.error('Error deleting car:', error);
      setNotification({ message: 'Х‰Х°ХЎХ»ХёХІХѕХҐЦЃ Х»Х¶Х»ХҐХ¬ ХґХҐЦ„ХҐХ¶ХЎХ¶:', type: 'error' });
    } finally {
      setConfirmDelete({ isOpen: false, id: null });
    }
  };

  const handleApprove = async (id) => {
    try {
      await approveCar(id);
      setCars(cars.map(car => car.id === id ? { ...car, is_approved: true, status: 'approved' } : car));
      setNotification({ message: 'Х„ХҐЦ„ХҐХ¶ХЎХ¶ Х°ХЎХЅХїХЎХїХѕХҐЦЃ:', type: 'success' });
    } catch (error) {
      console.error('Error approving car:', error);
      setNotification({ message: 'Х‰Х°ХЎХ»ХёХІХѕХҐЦЃ Х°ХЎХЅХїХЎХїХҐХ¬ ХґХҐЦ„ХҐХ¶ХЎХ¶:', type: 'error' });
    }
  };

  const handleReject = async (id) => {
    try {
      await rejectCar(id);
      setCars(cars.map(car => car.id === id ? { ...car, is_approved: false, status: 'rejected' } : car));
      setNotification({ message: 'Х„ХҐЦ„ХҐХ¶ХЎХ¶ ХўХЎЦЃХЎЦЂХЇХѕХҐЦЃ:', type: 'success' });
    } catch (error) {
      console.error('Error rejecting car:', error);
      setNotification({ message: 'Х‰Х°ХЎХ»ХёХІХѕХҐЦЃ ХўХЎЦЃХЎЦЂХЇХҐХ¬ ХґХҐЦ„ХҐХ¶ХЎХ¶:', type: 'error' });
    }
  };

  if (loading) return <div className="admin-loading"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="container admin-dashboard">
      {notification && (
        <Notification 
          message={notification.message} 
          type={notification.type} 
          onClose={() => setNotification(null)} 
        />
      )}
      <ConfirmModal 
        isOpen={confirmDelete.isOpen}
        title="Х‹Х¶Х»ХҐХ¬ ХґХҐЦ„ХҐХ¶ХЎХ¶"
        message="ХЋХЅХїХЎХћХ° ХҐЦ„, ХёЦЂ ХёЦ‚Х¦ХёЦ‚Хґ ХҐЦ„ ХѕХҐЦЂХ»Х¶ХЎХЇХЎХ¶ХЎХєХҐХЅ Х»Х¶Х»ХҐХ¬ ХЎХµХЅ ХґХҐЦ„ХҐХ¶ХЎХ¶:"
        onConfirm={confirmDeleteAction}
        onCancel={() => setConfirmDelete({ isOpen: false, id: null })}
      />
      <div className="admin-header">
        <h1>Admin Dashboard</h1>
        <Link to="/add-car" className="add-btn">
          <Plus size={20} /> Ф±ХѕХҐХ¬ХЎЦЃХ¶ХҐХ¬
        </Link>
      </div>

      <div className="admin-table-container">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Image</th>
              <th>Brand & Model</th>
              <th>Year</th>
              <th>Price</th>
              <th>Mileage</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map(car => (
              <tr key={car.id} className={car.is_sold ? 'row-sold' : ''}>
                <td>
                  <img src={car.main_image} alt={car.model} className="admin-thumb" />
                </td>
                <td>{car.brand} {car.model}</td>
                <td>{car.year}</td>
                <td>${car.price.toLocaleString()}</td>
                <td>{car.mileage.toLocaleString()} km</td>
                <td>
                  {car.is_sold ? (
                    <span className="status-sold"><Tag size={16} /> ХЋХЎХіХЎХјХѕХЎХ®</span>
                  ) : car.status === 'approved' ? (
                    <span className="status-approved"><CheckCircle size={16} /> ХЂХЎХЅХїХЎХїХѕХЎХ®</span>
                  ) : car.status === 'rejected' ? (
                    <span className="status-rejected"><X size={16} /> ХўХЎЦЃХЎЦЂХЇХѕХЎХ®</span>
                  ) : (
                    <span className="status-pending"><Clock size={16} /> ХЌХєХЎХЅХёЦ‚Хґ Х§</span>
                  )}
                </td>
                <td className="actions">
                  {!car.is_approved && (
                    <>
                      <button onClick={() => handleApprove(car.id)} className="approve-action" title="Approve">
                        <CheckCircle size={18} />
                      </button>
                      <button onClick={() => handleReject(car.id)} className="reject-action" title="Reject">
                        <X size={18} />
                      </button>
                    </>
                  )}
                  <Link to={`/edit-car/${car.id}`} className="edit-action" title="Edit">
                    <Edit2 size={18} />
                  </Link>
                  <button onClick={() => handleDelete(car.id)} className="delete-action" title="Delete">
                    <Trash2 size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminDashboard;


