import React, { useState, useMemo, useEffect } from 'react';
import CarCard from '../components/CarCard';
import { getCars } from '../services/carService';
import { Loader2 } from 'lucide-react';
import './Home.css';

const Home = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    brand: '',
    minPrice: '',
    maxPrice: '',
    year: '',
    fuel: '',
    transmission: ''
  });
  const [sortBy, setSortBy] = useState('newest');

  useEffect(() => {
    const fetchCars = async () => {
      try {
        const data = await getCars(true); // Fetch only approved cars for home page
        setCars(data);
      } catch (error) {
        console.error('Error fetching cars:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchCars();
  }, []);

  const brands = useMemo(() => [...new Set(cars.map(car => car.brand))], [cars]);
  const fuels = useMemo(() => [...new Set(cars.map(car => car.fuel_type))], [cars]);
  const transmissions = useMemo(() => [...new Set(cars.map(car => car.transmission))], [cars]);

  const filteredCars = useMemo(() => {
    return cars
      .filter(car => {
        const matchesSearch = (car.brand + ' ' + car.model).toLowerCase().includes(searchTerm.toLowerCase());
        const matchesBrand = filters.brand === '' || car.brand === filters.brand;
        const matchesMinPrice = filters.minPrice === '' || car.price >= Number(filters.minPrice);
        const matchesMaxPrice = filters.maxPrice === '' || car.price <= Number(filters.maxPrice);
        const matchesYear = filters.year === '' || car.year === Number(filters.year);
        const matchesFuel = filters.fuel === '' || car.fuel_type === filters.fuel;
        const matchesTransmission = filters.transmission === '' || car.transmission === filters.transmission;

        return matchesSearch && matchesBrand && matchesMinPrice && matchesMaxPrice && matchesYear && matchesFuel && matchesTransmission;
      })
      .sort((a, b) => {
        if (sortBy === 'price-low') return a.price - b.price;
        if (sortBy === 'price-high') return b.price - a.price;
        if (sortBy === 'newest') return b.year - a.year;
        return 0;
      });
  }, [cars, searchTerm, filters, sortBy]);

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  if (loading) return <div className="admin-loading"><Loader2 className="animate-spin" /></div>;

  return (
    <div className="home-page">
      <section className="hero">
        <div className="container">
          <h1>Գտեք Ձեր երազանքի մեքենան</h1>
          <p>Լավագույն առաջարկները մեկ վայրում</p>
          <div className="search-bar">
            <input 
              type="text" 
              placeholder="Որոնել ըստ մակնիշի կամ մոդելի..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </section>

      <div className="container main-content">
        <aside className="filters-sidebar">
          <h3>Ֆիլտրեր</h3>
          
          <div className="filter-group">
            <label>Մակնիշ</label>
            <select name="brand" value={filters.brand} onChange={handleFilterChange}>
              <option value="">Բոլորը</option>
              {brands.map(brand => <option key={brand} value={brand}>{brand}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label>Գին (սկսած)</label>
            <input type="number" name="minPrice" value={filters.minPrice} onChange={handleFilterChange} placeholder="$" />
          </div>

          <div className="filter-group">
            <label>Գին (մինչև)</label>
            <input type="number" name="maxPrice" value={filters.maxPrice} onChange={handleFilterChange} placeholder="$" />
          </div>

          <div className="filter-group">
            <label>Տարեթիվ</label>
            <input type="number" name="year" value={filters.year} onChange={handleFilterChange} placeholder="2023" />
          </div>

          <div className="filter-group">
            <label>Վառելիք</label>
            <select name="fuel" value={filters.fuel} onChange={handleFilterChange}>
              <option value="">Բոլորը</option>
              {fuels.map(fuel => <option key={fuel} value={fuel}>{fuel}</option>)}
            </select>
          </div>

          <div className="filter-group">
            <label>Փոխանցման տուփ</label>
            <select name="transmission" value={filters.transmission} onChange={handleFilterChange}>
              <option value="">Բոլորը</option>
              {transmissions.map(tr => <option key={tr} value={tr}>{tr}</option>)}
            </select>
          </div>

          <button className="reset-btn" onClick={() => {
            setFilters({brand: '', minPrice: '', maxPrice: '', year: '', fuel: '', transmission: ''});
            setSearchTerm('');
          }}>
            Մաքրել
          </button>
        </aside>

        <main className="cars-grid-container">
          <div className="grid-header">
            <p>Գտնվել է {filteredCars.length} մեքենա</p>
            <div className="sort-group">
              <label>Տեսակավորել:</label>
              <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                <option value="newest">Նորագույն</option>
                <option value="price-low">Գին: Էժանից թանկ</option>
                <option value="price-high">Գին: Թանկից էժան</option>
              </select>
            </div>
          </div>

          {filteredCars.length > 0 ? (
            <div className="cars-grid">
              {filteredCars.map(car => (
                <CarCard key={car.id} car={car} />
              ))}
            </div>
          ) : (
            <div className="no-results">
              <p>Մեքենաներ չեն գտնվել:</p>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Home;
