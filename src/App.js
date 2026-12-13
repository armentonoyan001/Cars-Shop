import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { FavoritesProvider } from './context/FavoritesContext';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import CarDetail from './pages/CarDetail';
import Favorites from './pages/Favorites';
import AddCar from './pages/AddCar';
import EditCar from './pages/EditCar';
import AdminDashboard from './pages/AdminDashboard';
import Login from './pages/Login';
import ProtectedRoute from './components/ProtectedRoute';
// import { seedCars } from './seedData';
import './App.css';

function App() {
  useEffect(() => {
    // Uncomment the following line to seed the database once if needed
    // seedCars();
  }, []);

  return (
    <FavoritesProvider>
      <Router>
        <Header />
        <main style={{ flex: 1 }}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/car/:id" element={<CarDetail />} />
            <Route path="/favorites" element={<Favorites />} />
            <Route path="/login" element={<Login />} />
            <Route path="/add-car" element={<AddCar />} />
            <Route 
              path="/edit-car/:id" 
              element={
                <ProtectedRoute>
                  <EditCar />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/admin" 
              element={
                <ProtectedRoute>
                  <AdminDashboard />
                </ProtectedRoute>
              } 
            />
          </Routes>
        </main>
        <Footer />
      </Router>
    </FavoritesProvider>
  );
}

export default App;
