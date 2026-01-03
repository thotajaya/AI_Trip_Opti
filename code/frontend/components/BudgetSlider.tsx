"use client";

import { useState, useEffect } from 'react';
import { IndianRupee } from 'lucide-react';

interface BudgetSliderProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  error?: string;
}

export default function BudgetSlider({ 
  value, 
  onChange, 
  min = 1000, 
  max = 200000,
  error 
}: BudgetSliderProps) {
  const [displayValue, setDisplayValue] = useState(value);

  useEffect(() => {
    setDisplayValue(value);
  }, [value]);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value);
    setDisplayValue(newValue);
    onChange(newValue);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = Number(e.target.value);
    if (newValue >= min && newValue <= max) {
      setDisplayValue(newValue);
      onChange(newValue);
    }
  };

  const formatCurrency = (amount: number) => {
    if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(1)}L`;
    }
    if (amount >= 1000) {
      return `₹${(amount / 1000).toFixed(0)}K`;
    }
    return `₹${amount}`;
  };

  const percentage = ((displayValue - min) / (max - min)) * 100;

  return (
    <div className="space-y-3">
      <label className="text-xs font-semibold text-green-300 uppercase tracking-wider ml-1">
        Budget Range
      </label>
      
      {/* Display Value */}
      <div className="flex items-center justify-between">
        <div className="relative group">
          <IndianRupee className="absolute left-3 top-2.5 w-4 h-4 text-slate-400 group-focus-within:text-green-400 transition-colors" />
          <input
            type="number"
            min={min}
            max={max}
            value={displayValue}
            onChange={handleInputChange}
            className={`bg-slate-900/50 border rounded-lg py-2 pl-10 pr-4 text-slate-100 text-sm w-32 focus:outline-none focus:ring-2 focus:ring-green-500/50 transition-all ${
              error ? 'border-red-500' : 'border-slate-700'
            }`}
          />
        </div>
        <div className="text-lg font-bold text-green-400">
          {formatCurrency(displayValue)}
        </div>
      </div>

      {/* Slider */}
      <div className="relative">
        <input
          type="range"
          min={min}
          max={max}
          step={1000}
          value={displayValue}
          onChange={handleSliderChange}
          className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
          style={{
            background: `linear-gradient(to right, #10b981 0%, #10b981 ${percentage}%, #374151 ${percentage}%, #374151 100%)`
          }}
        />
        
        {/* Range Labels */}
        <div className="flex justify-between text-xs text-slate-500 mt-1">
          <span>{formatCurrency(min)}</span>
          <span>{formatCurrency(max)}</span>
        </div>
      </div>

      {error && <p className="text-red-400 text-xs ml-1">{error}</p>}

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #10b981;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
          transition: all 0.2s ease;
        }
        
        .slider::-webkit-slider-thumb:hover {
          transform: scale(1.1);
          box-shadow: 0 4px 12px rgba(16, 185, 129, 0.4);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #10b981;
          cursor: pointer;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(0, 0, 0, 0.3);
        }
      `}</style>
    </div>
  );
}