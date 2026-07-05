'use client';

import { useState, useEffect } from 'react';

export default function DonorsPage() {
  const [formData, setFormData] = useState({
    name: '', fatherName: '', gender: 'MALE', dob: '', cnicNo: '', nationality: 'Pakistani',
    religion: '', occupation: '', contactPerson: '', phoneNo: '', mobileNo: '', emailId: '',
    permanentAddress: '', countryId: '', provinceId: '', districtId: '', cityId: '',
    donorAcId: '', ntnNo: '', registeredNo: '', membershipNo: '', membershipDate: '',
    isRegularVendor: false, type: 'INDIVIDUAL', introducerName: '', supportType: '',
    supportThrough: '', remarks: ''
  });

  const [donors, setDonors] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const [donorsRes, countriesRes, provincesRes, districtsRes, citiesRes] = await Promise.all([
        fetch('/api/donations/donors'),
        fetch('/api/setup/countries'),
        fetch('/api/setup/provinces'),
        fetch('/api/setup/districts'),
        fetch('/api/setup/cities')
      ]);

      const donorsData = await donorsRes.json();
      if (Array.isArray(donorsData)) setDonors(donorsData);
      
      setCountries(await countriesRes.json());
      setProvinces(await provincesRes.json());
      setDistricts(await districtsRes.json());
      setCities(await citiesRes.json());
    } catch (error) {
      console.error("Error fetching data:", error);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const res = await fetch('/api/donations/donors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (res.ok) {
        setMessage('✅ Donor registered successfully!');
        setFormData({
          name: '', fatherName: '', gender: 'MALE', dob: '', cnicNo: '', nationality: 'Pakistani',
          religion: '', occupation: '', contactPerson: '', phoneNo: '', mobileNo: '', emailId: '',
          permanentAddress: '', countryId: '', provinceId: '', districtId: '', cityId: '',
          donorAcId: '', ntnNo: '', registeredNo: '', membershipNo: '', membershipDate: '',
          isRegularVendor: false, type: 'INDIVIDUAL', introducerName: '', supportType: '',
          supportThrough: '', remarks: ''
        });
        fetchData();
      } else {
        const err = await res.json();
        setMessage(`❌ Error: ${err.error}`);
      }
    } catch (error) {
      setMessage('❌ Server connection error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 text-left" dir="ltr">
      <h1 className="text-3xl font-bold text-slate-800">
        Donor Management <span className="text-xl font-normal text-slate-500">(ڈونر مینجمنٹ)</span>
      </h1>

      {message && <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm text-md font-semibold text-slate-700">{message}</div>}

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold mb-6 text-emerald-600 border-b pb-2">
          Register New Donor <span className="text-sm font-normal text-slate-400">(نیا ڈونر یا وینڈر رجسٹر کریں)</span>
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Personal Info */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">1. Personal Information (ذاتی معلومات)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Donor / Organization Name *</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Father / Husband Name</label>
                <input type="text" value={formData.fatherName} onChange={e => setFormData({...formData, fatherName: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">CNIC Number</label>
                <input type="text" value={formData.cnicNo} onChange={e => setFormData({...formData, cnicNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Gender</label>
                <select value={formData.gender} onChange={e => setFormData({...formData, gender: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="MALE">Male</option>
                  <option value="FEMALE">Female</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Date of Birth</label>
                <input type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Occupation (پیشہ)</label>
                <input type="text" value={formData.occupation} onChange={e => setFormData({...formData, occupation: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
            </div>
          </div>

          {/* Section 2: Contact & Geography */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">2. Contact & Location (پتہ اور رابطہ)</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Mobile Number *</label>
                <input type="text" required value={formData.mobileNo} onChange={e => setFormData({...formData, mobileNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Phone Number</label>
                <input type="text" value={formData.phoneNo} onChange={e => setFormData({...formData, phoneNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Email ID</label>
                <input type="email" value={formData.emailId} onChange={e => setFormData({...formData, emailId: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              
              {/* Dropdowns for Geography */}
              <div>
                <label className="block text-xs font-semibold mb-1">Country</label>
                <select value={formData.countryId} onChange={e => setFormData({...formData, countryId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="">-- Select Country --</option>
                  {countries.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Province</label>
                <select value={formData.provinceId} onChange={e => setFormData({...formData, provinceId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="">-- Select Province --</option>
                  {provinces.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">District</label>
                <select value={formData.districtId} onChange={e => setFormData({...formData, districtId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="">-- Select District --</option>
                  {districts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">City</label>
                <select value={formData.cityId} onChange={e => setFormData({...formData, cityId: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="">-- Select City --</option>
                  {cities.map(city => <option key={city.id} value={city.id}>{city.name}</option>)}
                </select>
              </div>
              <div className="md:col-span-4">
                <label className="block text-xs font-semibold mb-1">Permanent Address</label>
                <input type="text" value={formData.permanentAddress} onChange={e => setFormData({...formData, permanentAddress: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
            </div>
          </div>

          {/* Section 3: ERP & Organization */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">3. ERP & Official Details (دفتری معلومات)</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Donor Account ID</label>
                <input type="text" value={formData.donorAcId} onChange={e => setFormData({...formData, donorAcId: e.target.value})} className="w-full p-2 border rounded-lg text-sm" placeholder="Ledger Link ID" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">NTN Number</label>
                <input type="text" value={formData.ntnNo} onChange={e => setFormData({...formData, ntnNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Type</label>
                <select value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="INDIVIDUAL">Individual (فرد)</option>
                  <option value="ORGANIZATION">Organization (ادارہ)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Membership No</label>
                <input type="text" value={formData.membershipNo} onChange={e => setFormData({...formData, membershipNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div className="md:col-span-4 flex items-center pt-2">
                <input type="checkbox" id="regVendor" checked={formData.isRegularVendor} onChange={e => setFormData({...formData, isRegularVendor: e.target.checked})} className="mr-2 h-4 w-4" />
                <label htmlFor="regVendor" className="text-xs font-bold text-blue-700">Is Regular Vendor?</label>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors text-sm shadow-sm">
              {loading ? 'Saving...' : 'Save Donor / Vendor'}
            </button>
          </div>
        </form>
      </div>

      {/* List Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <h2 className="text-xl font-bold p-6 border-b text-slate-700 bg-slate-50/50">
          Registered Donors / Vendors <span className="text-sm font-normal text-slate-400">(رجسٹرڈ افراد کی فہرست)</span>
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b">
                <th className="p-4">Name</th>
                <th className="p-4">Type</th>
                <th className="p-4">Mobile No</th>
                <th className="p-4">CNIC No</th>
                <th className="p-4">Vendor A/C</th>
              </tr>
            </thead>
            <tbody className="divide-y text-sm">
              {donors.length === 0 ? (
                <tr><td colSpan={5} className="p-8 text-center text-slate-400">No records found.</td></tr>
              ) : (
                donors.map(donor => (
                  <tr key={donor.id} className="hover:bg-slate-50">
                    <td className="p-4 font-semibold text-slate-800">{donor.name}</td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs ${donor.type === 'INDIVIDUAL' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
                        {donor.type === 'INDIVIDUAL' ? 'Individual' : 'Organization'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">{donor.mobileNo || donor.phoneNo || '-'}</td>
                    <td className="p-4 text-slate-600">{donor.cnicNo || '-'}</td>
                    <td className="p-4 text-slate-600">{donor.donorAcId || '-'}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}