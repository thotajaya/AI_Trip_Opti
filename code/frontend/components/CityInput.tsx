"use client";

import { useState, useRef, useEffect } from 'react';
import { MapPin, Search } from 'lucide-react';

interface CityInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  icon: React.ReactNode;
  error?: string;
  colorClass: string;
}

const popularCities = [
  'Mumbai', 'Delhi', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 
  'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur',
  'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri',
  'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik',
  'Faridabad', 'Meerut', 'Rajkot', 'Kalyan', 'Vasai', 'Varanasi',
  'Srinagar', 'Aurangabad', 'Dhanbad', 'Amritsar', 'Navi Mumbai',
  'Allahabad', 'Ranchi', 'Howrah', 'Coimbatore', 'Jabalpur',
  'Gwalior', 'Vijayawada', 'Jodhpur', 'Madurai', 'Raipur',
  'Kota', 'Guwahati', 'Chandigarh', 'Solapur', 'Hubballi',
  'Tiruchirappalli', 'Bareilly', 'Mysore', 'Tiruppur', 'Goa'
];

export default function CityInput({ 
  value, 
  onChange, 
  placeholder, 
  label, 
  icon, 
  error,
  colorClass 
}: CityInputProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [filteredCities, setFilteredCities] = useState<string[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (value) {
      const filtered = popularCities.filter(city =>
        city.toLowerCase().includes(value.toLowerCase())
      ).slice(0, 8);
      setFilteredCities(filtered);
    } else {
      setFilteredCities(popularCities.slice(0, 8));
    }
  }, [value]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(e.target.value);
    setIsOpen(true);
  };

  const handleCitySelect = (city: string) => {
    onChange(city);
    setIsOpen(false);
    inputRef.current?.blur();
  };

  return (
    <div className="space-y-2 relative" ref={dropdownRef}>
      <label className={`text-xs font-semibold ${colorClass} uppercase tracking-wider ml-1`}>
        {label}
      </label>
      
      <div className="relative group">
        {icon}
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={() => setIsOpen(true)}
          className={`w-full bg-slate-900/50 border rounded-xl py-3 pl-12 pr-10 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 transition-all ${
            error ? 'border-red-500 focus:ring-red-500/50' : `border-slate-700 focus:ring-${colorClass.split('-')[1]}-500/50 focus:border-${colorClass.split('-')[1]}-500`
          }`}
          placeholder={placeholder}
          autoComplete="off"
        />
        <Search className="absolute right-4 top-3.5 w-5 h-5 text-slate-400" />
      </div>

      {error && <p className="text-red-400 text-xs ml-1">{error}</p>}

      {/* Dropdown */}
      {isOpen && filteredCities.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-slate-800/95 backdrop-blur-xl border border-slate-600 rounded-xl shadow-2xl max-h-60 overflow-y-auto">
          {filteredCities.map((city, index) => (
            <button
              key={city}
              onClick={() => handleCitySelect(city)}
              className="w-full text-left px-4 py-3 hover:bg-slate-700/50 text-slate-200 hover:text-white transition-colors flex items-center gap-3 first:rounded-t-xl last:rounded-b-xl"
            >
              <MapPin className="w-4 h-4 text-slate-400" />
              <span className="font-medium">{city}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}