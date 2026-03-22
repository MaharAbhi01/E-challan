import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { PlusCircle, Search, Car, User, MapPin, Calendar, AlertTriangle, Upload, CheckCircle, X } from 'lucide-react';

function AddViolation() {
  const [formData, setFormData] = useState({
    vehicleNumber: '',
    violationType: '',
    date: '',
    location: '',
    notes: ''
  });
  const [violationTypes, setViolationTypes] = useState([]);
  const [vehicleData, setVehicleData] = useState(null);
  const [fileName, setFileName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  useEffect(() => {
    const fetchViolationTypes = async () => {
      try {
        const response = await api.get('/officer/violation-types');
        setViolationTypes(response.data);
      } catch (error) {
        console.error('Error fetching violation types:', error);
        setMessage('Failed to load violation types. Please try refreshing the page.');
        setMessageType('error');
      }
    };
    fetchViolationTypes();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setFileName(file.name);
  };

  const fetchVehicle = async () => {
    if (!formData.vehicleNumber.trim()) {
      setMessage('Please enter a vehicle number');
      return;
    }

    setLoading(true);
    setMessage('');
    
    try {
      const token = localStorage.getItem('token');
      console.log('Token from localStorage:', token);
      
      const response = await api.get(`/officer/lookup?vehicle_number=${formData.vehicleNumber}`);
      
      console.log('Vehicle lookup response:', response.data);
      setVehicleData(response.data);
      setMessage('Vehicle details fetched successfully!');
    } catch (error) {
      console.error('Vehicle lookup error:', error);
      setMessage(error.response?.data?.message || 'Vehicle not found');
      setVehicleData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!vehicleData) {
      setMessage('Please fetch vehicle details first');
      return;
    }

    if (!formData.violationType || !formData.date || !formData.location) {
      setMessage('Please fill all required fields');
      return;
    }

    setLoading(true);
    setMessage('');

    try {
      const formattedDate = new Date(formData.date).toISOString().slice(0, 19).replace('T', ' ');
      
      const violationData = {
        vehicle_id: vehicleData.vehicle_id,
        driver_id: vehicleData.driver_id,
        type_id: parseInt(formData.violationType),
        date: formattedDate,
        location: formData.location,
        notes: formData.notes || ''
      };

      const response = await api.post('/officer/violations', violationData);
      
      setMessage(`Challan generated successfully! Amount: ₹${response.data.amount}`);
      
      // Reset form
      setFormData({
        vehicleNumber: '',
        violationType: '',
        date: '',
        location: '',
        notes: ''
      });
      setVehicleData(null);
      setFileName('');
    } catch (error) {
      console.error('Error creating violation:', error);
      const errorMessage = error.response?.data?.message || error.message || 'Failed to generate challan';
      setMessage(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white shadow-xl">
          <div className="flex items-center gap-3 mb-2">
            <PlusCircle className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Add Traffic Violation</h1>
          </div>
          <p className="text-blue-100">Generate a new traffic violation challan</p>
        </div>

        {/* Message Display */}
        {message && (
          <div className={`rounded-xl p-4 flex items-center gap-3 ${
            message.includes('success') 
              ? 'bg-green-50 border border-green-200 text-green-800' 
              : 'bg-red-50 border border-red-200 text-red-800'
          }`}>
            {message.includes('success') ? (
              <CheckCircle className="w-5 h-5 flex-shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
            )}
            <span>{message}</span>
          </div>
        )}

        {/* Main Form Card */}
        <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Vehicle Number Section */}
              <div className="space-y-2">
                <label htmlFor="vehicleNumber" className="block text-sm font-medium text-gray-700">
                  Vehicle Number
                </label>
                <div className="flex gap-3">
                  <input
                    type="text"
                    id="vehicleNumber"
                    name="vehicleNumber"
                    placeholder="e.g. DL01AB1234"
                    value={formData.vehicleNumber}
                    onChange={handleInputChange}
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button 
                    type="button" 
                    onClick={fetchVehicle} 
                    disabled={loading}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
                  >
                    <Search className="w-4 h-4" />
                    {loading ? 'Fetching...' : 'Fetch'}
                  </button>
                </div>
              </div>

              {/* Vehicle Details Display */}
              {vehicleData && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <Car className="w-5 h-5 text-green-600" />
                    <h3 className="font-semibold text-green-800">Vehicle Details Found</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3">
                      <User className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Driver Name</p>
                        <p className="font-medium text-gray-900">{vehicleData.name}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Car className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Vehicle Number</p>
                        <p className="font-medium text-gray-900">{vehicleData.vehicle_number}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">License Number</p>
                        <p className="font-medium text-gray-900">{vehicleData.license_number}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <Car className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Vehicle Model</p>
                        <p className="font-medium text-gray-900">{vehicleData.model}</p>
                      </div>
                    </div>
                    {vehicleData.phone && (
                      <div className="flex items-center gap-3">
                        <User className="w-4 h-4 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Phone</p>
                          <p className="font-medium text-gray-900">{vehicleData.phone}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Violation Details */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="violationType" className="block text-sm font-medium text-gray-700">
                    Violation Type
                  </label>
                  <select 
                    id="violationType" 
                    name="violationType" 
                    value={formData.violationType} 
                    onChange={handleInputChange} 
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select Violation Type</option>
                    {violationTypes.map(type => (
                      <option key={type.id} value={type.id}>
                        {type.name} - ₹{type.fine_amount}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label htmlFor="date" className="block text-sm font-medium text-gray-700">
                    Date & Time
                  </label>
                  <input
                    type="datetime-local"
                    id="date"
                    name="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Location and Notes */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label htmlFor="location" className="block text-sm font-medium text-gray-700">
                    Location
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                    <input 
                      type="text" 
                      id="location" 
                      name="location" 
                      placeholder="Enter violation location" 
                      value={formData.location} 
                      onChange={handleInputChange} 
                      required
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label htmlFor="notes" className="block text-sm font-medium text-gray-700">
                    Notes (Optional)
                  </label>
                  <input 
                    type="text" 
                    id="notes" 
                    name="notes" 
                    placeholder="Additional notes" 
                    value={formData.notes} 
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* File Upload */}
              <div className="space-y-2">
                <label htmlFor="fileUpload" className="block text-sm font-medium text-gray-700">
                  Evidence Upload (Optional)
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    id="fileUpload"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label htmlFor="fileUpload" className="cursor-pointer">
                    <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                    {fileName ? (
                      <div>
                        <p className="text-sm font-medium text-gray-900">{fileName}</p>
                        <p className="text-xs text-gray-500">Click to change file</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-600">Click to upload evidence</p>
                        <p className="text-xs text-gray-500">JPG, PNG, or PDF (max 5MB)</p>
                      </div>
                    )}
                  </label>
                </div>
              </div>

              {/* Submit Button */}
              <div className="flex justify-end">
                <button 
                  type="submit" 
                  disabled={loading}
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-all shadow-lg"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Generating...
                    </>
                  ) : (
                    <>
                      <PlusCircle className="w-5 h-5" />
                      Generate Challan
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AddViolation;
