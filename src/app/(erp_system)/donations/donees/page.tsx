'use client';

import { useState, useEffect } from 'react';

export default function DoneesPage() {
  const [formData, setFormData] = useState({
    name: '', fatherName: '', gender: 'MALE', dob: '', cnicNo: '', religion: '', nationality: 'Pakistani',
    qualification: '', contactPerson: '', phoneNo: '', mobileNo: '', emailId: '', address: '',
    countryId: '', provinceId: '', districtId: '', cityId: '',
    homeStatus: 'Rented', familyMembers: '', menMembers: '', womenMembers: '', boyMembers: '', girlMembers: '',
    familyIncome: '', personalIncome: '', isSyed: false, hashimiFamilyCheck: false, zakatEligible: true,
    workAbility: '', problemType: '', caseHistory: '', remarks: '', introducerName: '', introducerPhone: '',
    registeredNo: '', membershipNo: '', membershipDate: '', caseCoordinator: '', bankAccountTitle: '',
    bankAccountNo: '', bankName: '', isOldHomeResident: false
  });

  const [donees, setDonees] = useState<any[]>([]);
  const [countries, setCountries] = useState<any[]>([]);
  const [provinces, setProvinces] = useState<any[]>([]);
  const [districts, setDistricts] = useState<any[]>([]);
  const [cities, setCities] = useState<any[]>([]);
  
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const fetchData = async () => {
    try {
      const [doneesRes, countriesRes, provincesRes, districtsRes, citiesRes] = await Promise.all([
        fetch('/api/donations/donees'),
        fetch('/api/setup/countries'),
        fetch('/api/setup/provinces'),
        fetch('/api/setup/districts'),
        fetch('/api/setup/cities')
      ]);

      const doneesData = await doneesRes.json();
      if (Array.isArray(doneesData)) setDonees(doneesData);
      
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
      const res = await fetch('/api/donations/donees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (res.ok) {
        setMessage('✅ Donee registered successfully!');
        // Reset form data after successful submission
         setFormData({
            name: '', fatherName: '', gender: 'MALE', dob: '', cnicNo: '', religion: '', nationality: 'Pakistani',
            qualification: '', contactPerson: '', phoneNo: '', mobileNo: '', emailId: '', address: '',
            countryId: '', provinceId: '', districtId: '', cityId: '',
            homeStatus: 'Rented', familyMembers: '', menMembers: '', womenMembers: '', boyMembers: '', girlMembers: '',
            familyIncome: '', personalIncome: '', isSyed: false, hashimiFamilyCheck: false, zakatEligible: true,
            workAbility: '', problemType: '', caseHistory: '', remarks: '', introducerName: '', introducerPhone: '',
            registeredNo: '', membershipNo: '', membershipDate: '', caseCoordinator: '', bankAccountTitle: '',
            bankAccountNo: '', bankName: '', isOldHomeResident: false
          });
        fetchData();
      } else {
        const err = await res.json();
        setMessage(`❌ Error: ${err.error}`);
      }
    } catch (error) { 
        setMessage('❌ Error connecting to server to save donee'); 
    }
    finally { setLoading(false); }
  };

  return (
    <div className="space-y-8 text-left" dir="ltr">
      <h1 className="text-3xl font-bold text-slate-800">
        Donee Management <span className="text-xl font-normal text-slate-500">(مستحقین مینجمنٹ)</span>
      </h1>

      {message && <div className="p-4 rounded-lg bg-white border border-slate-200 shadow-sm text-md font-semibold text-slate-700">{message}</div>}

      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
        <h2 className="text-xl font-bold mb-6 text-emerald-600 border-b pb-2">
          Register New Donee <span className="text-sm font-normal text-slate-400">(نیا مستحق رجسٹر کریں)</span>
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Section 1: Sharia Verification */}
          <div className="bg-amber-50/50 p-4 rounded-lg border border-amber-100 space-y-4">
            <h3 className="text-sm font-bold text-amber-800 uppercase tracking-wider">1. Sharia Verification (شرعی جانچ)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center">
                <input 
                    type="checkbox" 
                    id="isSyed" 
                    checked={formData.isSyed} 
                    onChange={e => setFormData({...formData, isSyed: e.target.checked, zakatEligible: !e.target.checked})} 
                    className="mr-2 h-4 w-4" 
                />
                <label htmlFor="isSyed" className="text-xs font-bold text-red-700">Is Syed / Sadat? (سادات چیک - زکوٰۃ گارڈ)</label>
              </div>
              <div className="flex items-center">
                <input 
                    type="checkbox" 
                    id="hashimi" 
                    checked={formData.hashimiFamilyCheck} 
                    onChange={e => setFormData({...formData, hashimiFamilyCheck: e.target.checked})} 
                    className="mr-2 h-4 w-4" 
                />
                <label htmlFor="hashimi" className="text-xs font-semibold">Banu Hashim Family Check</label>
              </div>
              <div className="flex items-center">
                <input 
                    type="checkbox" 
                    id="zakatEligible" 
                    checked={formData.zakatEligible} 
                    disabled={formData.isSyed} 
                    onChange={e => setFormData({...formData, zakatEligible: e.target.checked})} 
                    className="mr-2 h-4 w-4" 
                />
                <label htmlFor="zakatEligible" className="text-xs font-semibold">Eligible for Zakat? (زکوٰۃ کا مستحق ہے؟)</label>
              </div>
            </div>
          </div>

          {/* Section 2: Personal Info */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
             <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">2. Personal Information (ذاتی معلومات)</h3>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                <label className="block text-xs font-semibold mb-1">Donee Name *</label>
                <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
                </div>
                <div>
                <label className="block text-xs font-semibold mb-1">Father / Husband Name</label>
                <input type="text" value={formData.fatherName} onChange={e => setFormData({...formData, fatherName: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
                </div>
                <div>
                <label className="block text-xs font-semibold mb-1">CNIC Number *</label>
                <input type="text" required value={formData.cnicNo} onChange={e => setFormData({...formData, cnicNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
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
                  <label className="block text-xs font-semibold mb-1">Mobile Number *</label>
                  <input type="text" required value={formData.mobileNo} onChange={e => setFormData({...formData, mobileNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
                </div>
            </div>
          </div>

          {/* Section 3: Geographical Info */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
             <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">3. Location Details (پتہ اور علاقہ)</h3>
             <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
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
                  <label className="block text-xs font-semibold mb-1">Address</label>
                  <input type="text" value={formData.address} onChange={e => setFormData({...formData, address: e.target.value})} className="w-full p-2 border rounded-lg text-sm" placeholder="Enter complete address..." />
                </div>
             </div>
          </div>

          {/* Section 4: Family & Financial Status */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">4. Family & Financial Status (خاندانی اور مالی حالت)</h3>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Total Members</label>
                <input type="number" value={formData.familyMembers} onChange={e => setFormData({...formData, familyMembers: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Home Status</label>
                <select value={formData.homeStatus} onChange={e => setFormData({...formData, homeStatus: e.target.value})} className="w-full p-2 border rounded-lg text-sm bg-white">
                  <option value="Rented">Rented (کرایہ)</option>
                  <option value="Owned">Owned (ذاتی)</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Family Income</label>
                <input type="number" value={formData.familyIncome} onChange={e => setFormData({...formData, familyIncome: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Personal Income</label>
                <input type="number" value={formData.personalIncome} onChange={e => setFormData({...formData, personalIncome: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Problem / Case Type (e.g. Marriage, Medical)</label>
                <input type="text" value={formData.problemType} onChange={e => setFormData({...formData, problemType: e.target.value})} className="w-full p-2 border rounded-lg text-sm" placeholder="شادی، علاج، کاروبار، قرضہ" />
              </div>
              <div className="md:col-span-6 flex items-center pt-2">
                <input type="checkbox" id="oldHome" checked={formData.isOldHomeResident} onChange={e => setFormData({...formData, isOldHomeResident: e.target.checked})} className="mr-2 h-4 w-4" />
                <label htmlFor="oldHome" className="text-xs font-bold text-blue-700">Maan Ghar Old Home Resident? (ماں گھر کا رہائشی)</label>
              </div>
            </div>
          </div>

          {/* Section 5: Bank Details */}
          <div className="bg-slate-50/50 p-4 rounded-lg space-y-4">
            <h3 className="text-sm font-bold text-slate-500 uppercase tracking-wider">5. Bank Account Details (ادائیگی کے لیے بینک کا کھاتا)</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Bank Name</label>
                <input type="text" value={formData.bankName} onChange={e => setFormData({...formData, bankName: e.target.value})} className="w-full p-2 border rounded-lg text-sm" placeholder="e.g. HBL, Meezan" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Account Title</label>
                <input type="text" value={formData.bankAccountTitle} onChange={e => setFormData({...formData, bankAccountTitle: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Account / IBAN Number</label>
                <input type="text" value={formData.bankAccountNo} onChange={e => setFormData({...formData, bankAccountNo: e.target.value})} className="w-full p-2 border rounded-lg text-sm" />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={loading} className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-lg transition-colors disabled:bg-slate-300 text-sm shadow-sm">
              {loading ? 'Saving...' : 'Save Beneficiary Record'}
            </button>
          </div>
        </form>
      </div>

       {/* Donees List Table Card */}
       <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden mt-8">
        <h2 className="text-xl font-bold p-6 border-b border-slate-100 text-slate-700 bg-slate-50/50">
          Registered Beneficiaries List <span className="text-sm font-normal text-slate-400">(رجسٹرڈ مستحقین کی فہرست)</span>
        </h2>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 text-slate-500 text-xs font-semibold uppercase tracking-wider border-b border-slate-100">
                <th className="p-4">Name</th>
                <th className="p-4">CNIC No</th>
                <th className="p-4">Mobile No</th>
                <th className="p-4">Zakat Eligible</th>
                <th className="p-4">Problem Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm text-slate-600">
              {donees.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-slate-400">
                    No beneficiaries registered yet.
                  </td>
                </tr>
              ) : (
                donees.map((donee) => (
                  <tr key={donee.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="p-4 font-semibold text-slate-800">{donee.name}</td>
                    <td className="p-4 text-slate-600">{donee.cnicNo || '-'}</td>
                    <td className="p-4 text-slate-600">{donee.mobileNo || '-'}</td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        donee.zakatEligible 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : 'bg-red-50 text-red-700 border border-red-100'
                      }`}>
                        {donee.zakatEligible ? 'Yes' : 'No'}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">{donee.problemType || '-'}</td>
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